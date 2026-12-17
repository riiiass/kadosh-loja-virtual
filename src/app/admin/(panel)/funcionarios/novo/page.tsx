import Link from "next/link";
import { Card, PageHeader, btnGhost } from "@/components/admin/ui";
import { EmployeeForm } from "@/components/admin/EmployeeForm";

export const metadata = { title: "Novo funcionário" };

export default function NewEmployee() {
  return (
    <>
      <PageHeader title="Novo funcionário" subtitle="Depois do cadastro você lança ponto, produção, faltas e pagamentos na ficha.">
        <Link href="/admin/funcionarios" className={btnGhost}>Voltar</Link>
      </PageHeader>
      <Card><EmployeeForm /></Card>
    </>
  );
}
