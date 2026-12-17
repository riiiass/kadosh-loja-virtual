import { prisma } from "@/lib/prisma";
import { Card, PageHeader, dateTime } from "@/components/admin/ui";

export const metadata = { title: "Mensagens" };

export default async function Messages() {
  const [messages, subscribers] = await Promise.all([
    prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 100 }),
    prisma.newsletterSubscriber.count(),
  ]);
  return (
    <>
      <PageHeader title="Mensagens" subtitle={`Contatos recebidos pelo site. Newsletter: ${subscribers} inscrito(s).`} />
      {messages.length === 0 ? <Card><p className="text-sm text-adm-muted">Nenhuma mensagem ainda.</p></Card> : messages.map((m) => (
        <Card key={m.id}>
          <div className="flex flex-wrap items-baseline justify-between gap-2"><p className="font-semibold">{m.subject}</p><p className="text-xs text-adm-muted">{dateTime(m.createdAt)}</p></div>
          <p className="text-sm">{m.name} · <a href={`mailto:${m.email}`} className="underline">{m.email}</a></p>
          <p className="mt-3 whitespace-pre-line text-sm">{m.message}</p>
        </Card>
      ))}
    </>
  );
}
