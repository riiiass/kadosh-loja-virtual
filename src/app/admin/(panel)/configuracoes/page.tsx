import { getSettings } from "@/modules/settings/service";
import { saveSettings } from "@/modules/admin/settings-actions";
import { ActionForm } from "@/components/admin/ActionForm";
import { Card, PageHeader, hint, input, labelCls } from "@/components/admin/ui";

export const metadata = { title: "Configurações" };

export default async function SettingsPage() {
  const s = await getSettings();
  return (
    <>
      <PageHeader title="Configurações" subtitle="Contatos, textos institucionais e políticas exibidos no site." />
      <ActionForm action={saveSettings} className="space-y-6" submit="Salvar configurações">
        <Card title="Contato e redes">
          <div className="grid gap-4 sm:grid-cols-3">
            <label className={labelCls}>E-mail de contato<input name="contactEmail" type="email" defaultValue={s.contactEmail} className={input} /></label>
            <label className={labelCls}>WhatsApp (só números, com DDD)<input name="whatsapp" defaultValue={s.whatsapp} className={input} placeholder="5585999999999" /><span className={hint}>Aparece no rodapé como canal de dúvidas, não para fechar pedidos.</span></label>
            <label className={labelCls}>Instagram (usuário ou link)<input name="instagram" defaultValue={s.instagram} className={input} /></label>
          </div>
        </Card>
        <Card title="Dados da empresa (obrigatórios por lei)">
          <p className={`${hint} mb-4`}>O Decreto 7.962/2013 exige que a loja virtual mostre nome empresarial, CNPJ (ou CPF), endereço e contato. Aparecem no rodapé de todas as páginas.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelCls}>Nome empresarial (razão social ou nome completo)<input name="legalName" defaultValue={s.legalName} className={input} /></label>
            <label className={labelCls}>CNPJ ou CPF<input name="legalDocument" defaultValue={s.legalDocument} className={input} /></label>
            <label className={`${labelCls} sm:col-span-2`}>Endereço físico completo<input name="legalAddress" defaultValue={s.legalAddress} className={input} placeholder="Rua, número, bairro, cidade/UF, CEP" /></label>
          </div>
        </Card>
        <Card title="Meta de vendas">
          <label className={`${labelCls} max-w-xs`}>Meta de faturamento mensal (R$)<input name="salesTargetMonthly" inputMode="decimal" defaultValue={s.salesTargetMonthly} className={input} placeholder="10.000,00" /><span className={hint}>Aparece no painel com o percentual alcançado no mês.</span></label>
        </Card>
        <Card title="Pagamento">
          <label className={`${labelCls} max-w-xs`}>Parcelamento máximo no cartão<input name="installmentsMax" type="number" min={1} max={24} defaultValue={s.installmentsMax} className={input} placeholder="ex.: 12" /><span className={hint}>Coloque o mesmo número de parcelas que a sua conta PagBank permite. Em branco, o site mostra só “Parcele no cartão de crédito” e o PagBank usa o padrão da conta. Juros seguem o PagBank.</span></label>
          <label className={`${labelCls} max-w-xs`}>Prazo de produção (dias úteis)<input name="productionDays" type="number" min={0} max={30} defaultValue={s.productionDays} className={input} placeholder="3" /><span className={hint}>Tempo para estampar depois do pagamento. Aparece na página do produto e é somado ao prazo do frete. Em branco = 3.</span></label>
        </Card>
        <Card title="Remetente da etiqueta (SuperFrete)">
          <p className={`${hint} mb-4`}>Endereço de onde as encomendas saem. Usado para gerar a etiqueta pelo painel. O CEP de origem é o da variável SHIPPING_ORIGIN_ZIP (o mesmo do cálculo de frete).</p>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className={`${labelCls} sm:col-span-3`}>Nome do remetente (nome e sobrenome)<input name="senderName" defaultValue={s.senderName} className={input} placeholder="ex.: Loja KADOSH" /><span className={hint}>A SuperFrete pede pelo menos duas palavras.</span></label>
            <label className={`${labelCls} sm:col-span-2`}>Rua<input name="senderStreet" defaultValue={s.senderStreet} className={input} /></label>
            <label className={labelCls}>Número<input name="senderNumber" defaultValue={s.senderNumber} className={input} /></label>
            <label className={labelCls}>Complemento<input name="senderComplement" defaultValue={s.senderComplement} className={input} /></label>
            <label className={labelCls}>Bairro<input name="senderDistrict" defaultValue={s.senderDistrict} className={input} /></label>
            <label className={labelCls}>Cidade<input name="senderCity" defaultValue={s.senderCity} className={input} /></label>
            <label className={labelCls}>UF<input name="senderState" maxLength={2} defaultValue={s.senderState} className={`${input} uppercase`} placeholder="CE" /></label>
          </div>
        </Card>
        <Card title="Estoque">
          <label className={`${labelCls} max-w-xs`}>Avisar estoque baixo a partir de (un.)<input name="lowStockThreshold" type="number" min={0} defaultValue={s.lowStockThreshold || 5} className={input} /></label>
        </Card>
        <Card title="Página Sobre">
          <label className={labelCls}>Texto da marca<textarea name="aboutText" rows={6} defaultValue={s.aboutText} className={input} /><span className={hint}>Em branco, a página usa um texto padrão. Separe parágrafos com uma linha em branco.</span></label>
        </Card>
        <Card title="Políticas">
          <p className={`${hint} mb-4`}>Revise os textos antes de publicar (ideal com apoio jurídico). Páginas sem texto mostram “conteúdo em elaboração”.</p>
          <div className="space-y-4">
            {([["policy_privacidade", "Política de privacidade"], ["policy_trocas", "Trocas e devoluções"], ["policy_termos", "Termos de uso"], ["policy_entrega", "Política de entrega"], ["policy_pagamentos", "Política de pagamentos"]] as const).map(([k, l]) => (
              <label key={k} className={labelCls}>{l}<textarea name={k} rows={5} defaultValue={s[k]} className={input} /></label>
            ))}
          </div>
        </Card>
      </ActionForm>
    </>
  );
}
