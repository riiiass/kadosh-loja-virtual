"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { parseBRL } from "@/lib/money";
import { detectMime, MAX_UPLOAD } from "@/lib/media";
import { isYM, localDate, localDateTime } from "@/lib/time";
import { done, fail, type ActionState } from "@/lib/action-state";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const refresh = () => revalidatePath("/admin", "layout");
const log = (msg: string, by: string) => console.info(`[admin/funcionarios] ${msg} (${by})`);

// ---------- cadastro ----------
const employeeSchema = z.object({
  name: z.string().min(3, "Informe o nome completo.").max(120),
  role: z.string().min(2, "Informe a função (ex.: Costureira).").max(60),
  phone: z.string().max(20).optional(),
  cpf: z.string().max(14).optional(),
  notes: z.string().max(2000).optional(),
});

export async function saveEmployee(_: ActionState, f: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const p = employeeSchema.safeParse({ name: str(f, "name"), role: str(f, "role"), phone: str(f, "phone") || undefined, cpf: str(f, "cpf") || undefined, notes: str(f, "notes") || undefined });
  if (!p.success) return fail(p.error.issues[0].message);
  const dailyRateCents = parseBRL(str(f, "dailyRate"));
  if (!dailyRateCents) return fail("Informe o valor da diária (ex.: 80,00).");
  const hireDate = localDate(str(f, "hireDate"));
  if (!hireDate) return fail("Informe a data de início.");
  const id = str(f, "id");
  const data = { ...p.data, phone: p.data.phone ?? null, cpf: p.data.cpf ?? null, notes: p.data.notes ?? null, dailyRateCents, hireDate };
  const saved = id ? await prisma.employee.update({ where: { id }, data }) : await prisma.employee.create({ data });
  log(`${id ? "editou" : "cadastrou"} ${saved.name}`, admin.email);
  refresh();
  if (!id) redirect(`/admin/funcionarios/${saved.id}`);
  return done("Dados salvos.");
}

export async function toggleEmployee(_: ActionState, f: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const e = await prisma.employee.findUnique({ where: { id: str(f, "id") } });
  if (!e) return fail("Funcionário não encontrado.");
  await prisma.employee.update({ where: { id: e.id }, data: { active: !e.active } });
  log(`${e.active ? "desativou" : "reativou"} ${e.name}`, admin.email);
  refresh();
  return done(e.active ? "Funcionário desativado (histórico mantido)." : "Funcionário reativado.");
}

// ---------- ponto ----------
export async function clockIn(_: ActionState, f: FormData): Promise<ActionState> {
  await requireAdmin();
  const employeeId = str(f, "employeeId");
  const open = await prisma.timeEntry.findFirst({ where: { employeeId, clockOut: null } });
  if (open) return fail("Já existe uma entrada aberta. Registre a saída primeiro.");
  await prisma.timeEntry.create({ data: { employeeId, clockIn: new Date() } });
  refresh();
  return done("Entrada registrada.");
}

export async function clockOut(_: ActionState, f: FormData): Promise<ActionState> {
  await requireAdmin();
  const open = await prisma.timeEntry.findFirst({ where: { employeeId: str(f, "employeeId"), clockOut: null }, orderBy: { clockIn: "desc" } });
  if (!open) return fail("Não há entrada aberta.");
  await prisma.timeEntry.update({ where: { id: open.id }, data: { clockOut: new Date() } });
  refresh();
  return done("Saída registrada.");
}

export async function addTimeEntry(_: ActionState, f: FormData): Promise<ActionState> {
  await requireAdmin();
  const day = str(f, "date");
  const inAt = localDateTime(day, str(f, "in"));
  const outRaw = str(f, "out");
  const outAt = outRaw ? localDateTime(day, outRaw) : null;
  if (!inAt) return fail("Informe a data e o horário de entrada.");
  if (outRaw && (!outAt || outAt <= inAt)) return fail("A saída precisa ser depois da entrada.");
  await prisma.timeEntry.create({ data: { employeeId: str(f, "employeeId"), clockIn: inAt, clockOut: outAt, note: str(f, "note") || null } });
  refresh();
  return done("Ponto lançado.");
}

// ---------- produção ----------
export async function addProduction(_: ActionState, f: FormData): Promise<ActionState> {
  await requireAdmin();
  const date = localDate(str(f, "date"));
  const quantity = parseInt(str(f, "quantity"), 10);
  const item = str(f, "item");
  if (!date) return fail("Informe a data.");
  if (!Number.isInteger(quantity) || quantity <= 0 || quantity > 100000) return fail("Quantidade inválida.");
  if (item.length < 2) return fail("Informe a peça ou o modelo.");
  await prisma.productionEntry.create({ data: { employeeId: str(f, "employeeId"), date, quantity, item: item.slice(0, 120), note: str(f, "note") || null } });
  refresh();
  return done("Produção lançada.");
}

// ---------- faltas e atestados ----------
export async function addAbsence(_: ActionState, f: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const startDate = localDate(str(f, "date"));
  const days = parseInt(str(f, "days") || "1", 10);
  const type = str(f, "type");
  if (!startDate) return fail("Informe a data.");
  if (!Number.isInteger(days) || days < 1 || days > 365) return fail("Quantidade de dias inválida.");
  if (!["UNJUSTIFIED", "JUSTIFIED", "MEDICAL"].includes(type)) return fail("Escolha o tipo.");

  let attachmentId: string | null = null;
  const file = f.get("file");
  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_UPLOAD) return fail("Arquivo acima de 3 MB.");
    const bytes = new Uint8Array(await file.arrayBuffer());
    const mime = detectMime(bytes, true);
    if (!mime) return fail("Envie o atestado em PDF, JPG, PNG ou WebP.");
    attachmentId = (await prisma.media.create({ data: { mime, size: bytes.length, data: Buffer.from(bytes), private: true } })).id;
  }
  await prisma.absence.create({ data: { employeeId: str(f, "employeeId"), startDate, days, type: type as "UNJUSTIFIED" | "JUSTIFIED" | "MEDICAL", reason: str(f, "reason").slice(0, 300) || null, attachmentId } });
  log(`lançou ausência (${type}, ${days} dia/s)`, admin.email);
  refresh();
  return done("Registrado.");
}

// ---------- pagamentos ----------
export async function addPayment(_: ActionState, f: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const date = localDate(str(f, "date"));
  const amountCents = parseBRL(str(f, "amount"));
  const type = str(f, "type");
  const month = str(f, "month");
  if (!date) return fail("Informe a data.");
  if (!amountCents) return fail("Informe um valor válido.");
  if (!["PAYMENT", "ADVANCE", "BONUS", "DEDUCTION"].includes(type)) return fail("Escolha o tipo.");
  if (!isYM(month)) return fail("Mês de referência inválido.");
  await prisma.employeePayment.create({ data: { employeeId: str(f, "employeeId"), date, month, type: type as "PAYMENT" | "ADVANCE" | "BONUS" | "DEDUCTION", amountCents, note: str(f, "note").slice(0, 200) || null } });
  log(`lançou ${type} de ${amountCents} centavos`, admin.email);
  refresh();
  return done("Lançamento registrado.");
}

// ---------- exclusões ----------
const MODELS = { time: "timeEntry", production: "productionEntry", absence: "absence", payment: "employeePayment" } as const;

export async function deleteRecord(_: ActionState, f: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const kind = str(f, "kind") as keyof typeof MODELS;
  const id = str(f, "id");
  if (!(kind in MODELS)) return fail("Registro inválido.");
  if (kind === "absence") {
    const a = await prisma.absence.findUnique({ where: { id } });
    if (a?.attachmentId) await prisma.media.deleteMany({ where: { id: a.attachmentId } });
    await prisma.absence.deleteMany({ where: { id } });
  } else if (kind === "time") await prisma.timeEntry.deleteMany({ where: { id } });
  else if (kind === "production") await prisma.productionEntry.deleteMany({ where: { id } });
  else await prisma.employeePayment.deleteMany({ where: { id } });
  log(`excluiu ${kind} ${id}`, admin.email);
  refresh();
  return done("Excluído.");
}

