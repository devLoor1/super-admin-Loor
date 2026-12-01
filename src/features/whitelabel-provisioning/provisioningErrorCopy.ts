/**
 * Operator-facing copy for Control Plane provisioning error codes.
 * Keep codes visible for support; prefer clear action over raw Core jargon.
 */

export type ProvisioningErrorView = {
  title: string
  description: string
  code: string | null
}

const COPY: Record<string, { title: string; description: string }> = {
  E_TENANT_SLUG_EXISTS: {
    title: 'Slug já existe no Core',
    description:
      'Este slug já pertence a um Whitelabel. A implantação não sobrescreve tenants existentes — escolha outro slug ou opere o Whitelabel já cadastrado.',
  },
  E_RUNNING_STUCK: {
    title: 'Implantação travada recuperada',
    description:
      'O provisioning ficou em execução além do tempo esperado e foi marcado como falho automaticamente. Você pode tentar novamente com segurança.',
  },
  E_SECRETS_REQUIRED: {
    title: 'Credenciais necessárias novamente',
    description:
      'Senha SMTP, admin inicial ou chaves de gateway não estão mais na memória do Control Plane (reinício ou TTL). Reinforme as credenciais no retry.',
  },
  E_FRONTEND_READINESS_FAILED: {
    title: 'Frontend / tenant não confirmados',
    description:
      'DNS, HTTPS ou bootstrap não confirmaram o Whitelabel esperado neste domínio. Corrija o front/DNS e reexecute a etapa de readiness.',
  },
  E_DNS_READINESS_FAILED: {
    title: 'DNS / HTTPS não confirmados',
    description:
      'A verificação de DNS ou HTTPS falhou para o tenant esperado. Ajuste o DNS e tente novamente.',
  },
  E_PROVISIONING_IN_PROGRESS: {
    title: 'Já existe implantação em andamento',
    description:
      'Há um provisioning PENDING/RUNNING/WAITING para este slug. Aguarde a conclusão ou trate o provisioning ativo antes de iniciar outro.',
  },
  E_PROVISIONING_NOT_FAILED: {
    title: 'Retry indisponível',
    description: 'Só é possível reexecutar quando a implantação está com status Falhou.',
  },
  E_STEP_NOT_RETRYABLE: {
    title: 'Etapa não reexecutável',
    description:
      'Esta etapa não pode ser repetida neste estado (ex.: CREATE_TENANT já concluído com sucesso).',
  },
}

export function provisioningErrorView(
  code: string | null | undefined,
  fallbackMessage?: string | null,
): ProvisioningErrorView {
  const normalized = String(code || '').trim()
  const known = normalized ? COPY[normalized] : undefined
  if (known) {
    return { title: known.title, description: known.description, code: normalized }
  }
  const message = String(fallbackMessage || '').trim()
  return {
    title: message ? 'Falha na implantação' : 'Falha na implantação',
    description: message || 'A implantação não foi concluída. Veja a etapa marcada como falha.',
    code: normalized || null,
  }
}

/** Short banner line for wizard HTTP failures that expose a code. */
export function provisioningSubmitHint(status: number, code?: string | null): string | null {
  if (code && COPY[code]) return COPY[code].description
  if (status === 409) {
    return COPY.E_PROVISIONING_IN_PROGRESS.description
  }
  return null
}
