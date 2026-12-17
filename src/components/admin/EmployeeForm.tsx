import { ActionForm } from "./ActionForm";
import { hint, input, labelCls } from "./ui";
import { saveEmployee } from "@/modules/hr/actions";
import { centsToInput } from "@/lib/money";
import { localParts, todayStr } from "@/lib/time";

type E = { id: string; name: string; role: string; cpf: string | null; phone: string | null; hireDate: Date; dailyRateCents: number; notes: string | null };

export function EmployeeForm({ employee }: { employee?: E }) {
  return (
    <ActionForm action={saveEmployee} className="space-y-4" submit={employee ? "Salvar dados" : "Cadastrar funcionário"}>
      {employee && <input type="hidden" name="id" value={employee.id} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={labelCls}>Nome completo<input name="name" required defaultValue={employee?.name} className={input} /></label>
        <label className={labelCls}>Função<input name="role" required defaultValue={employee?.role} className={input} placeholder="Costureira, Cortador, Acabamento…" list="funcoes" /></label>
        <datalist id="funcoes"><option value="Costureira" /><option value="Costureiro" /><option value="Cortador(a)" /><option value="Acabamento" /><option value="Estampador(a)" /><option value="Auxiliar de produção" /></datalist>
      </div>
      <div className="grid gap-4 sm:grid-cols-4">
        <label className={labelCls}>Valor da diária (R$)<input name="dailyRate" required inputMode="decimal" defaultValue={employee ? centsToInput(employee.dailyRateCents) : ""} className={input} placeholder="80,00" /></label>
        <label className={labelCls}>Começou em<input name="hireDate" type="date" required defaultValue={employee ? localParts(employee.hireDate).key : todayStr()} className={input} /></label>
        <label className={labelCls}>Telefone<input name="phone" type="tel" defaultValue={employee?.phone ?? ""} className={input} /></label>
        <label className={labelCls}>CPF<input name="cpf" defaultValue={employee?.cpf ?? ""} className={input} /></label>
      </div>
      <label className={labelCls}>Observações<textarea name="notes" rows={2} defaultValue={employee?.notes ?? ""} className={input} /><span className={hint}>Uso interno. Evite registrar informações de saúde aqui.</span></label>
    </ActionForm>
  );
}
