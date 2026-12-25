'use client'

import { useState } from 'react'
import { Notice } from '@/components/forms/Field'
import { useApi } from '@/hooks/useApi'
import { useLeave } from '@/hooks/useLeave'
import { callApi } from '@/lib/api/client'
import type { Account } from '@/lib/api/types'
import { makePassword } from '@/lib/password'
import { roleNames } from './access'
import { AccountForm } from './AccountForm'
import { explainStaffError } from './explain'
import { useStaffUser } from './StaffUserContext'

type Handover = { email: string; password: string }

export function AccountsDesk() {
  const me = useStaffUser()
  const { data: accounts, error, reload } = useApi<Account[]>('staff/accounts', { staff: true })
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const [handover, setHandover] = useState<Handover | null>(null)

  // Otherwise the next person at this computer could still read the password.
  useLeave(() => setHandover(null))

  const change = async (account: Account, body: { active?: boolean; password?: string }) => {
    setBusy(true)
    setProblem(null)
    setHandover(null)
    try {
      await callApi(`staff/accounts/${account.id}`, { method: 'PATCH', staff: true, body })
      if (body.password) setHandover({ email: account.email, password: body.password })
    } catch (caught) {
      setProblem(explainStaffError(caught))
    }
    reload()
    setBusy(false)
  }
  const renew = (account: Account) => {
    if (window.confirm(`Give ${account.name} a new password? The old one stops working at once.`)) void change(account, { password: makePassword() })
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-start">
      <section aria-labelledby="accounts-title">
        <h1 id="accounts-title" className="t-2">Accounts</h1>
        <p className="mt-2 text-soft">Everybody signs in with their own account. Switch it off when somebody leaves.</p>
        {(problem || error) && <div className="mt-4"><Notice>{problem ?? explainStaffError(error)}</Notice></div>}
        {handover && (
          <div role="status" className="mt-4 rounded-md bg-go-wash px-5 py-4 text-go">
            <p className="font-semibold">Password for {handover.email}. It is shown only now, so pass it on before you leave this page.</p>
            <p data-testid="new-password" className="num mt-2 select-all font-mono text-2xl text-ink">{handover.password}</p>
          </div>
        )}
        <ul className="mt-5 grid gap-2">
          {accounts?.map((account) => (
            <li key={account.id} data-testid="account" className="flex flex-wrap items-center justify-between gap-4 rounded-md bg-ground p-4">
              <div className="min-w-0">
                <p className="text-lg font-semibold leading-tight">{account.name}</p>
                <p className="break-all text-soft">{account.email}</p>
                <p>{account.doctor ? `Doctor, sees the patients of ${account.doctor.name}` : roleNames[account.role]}{!account.active && <span className="font-semibold text-alert">, switched off</span>}</p>
              </div>
              {account.id === me.id ? (
                <p className="text-soft">This is you</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {account.active && <button type="button" disabled={busy} onClick={() => renew(account)} className="btn btn-line btn-sm">New password</button>}
                  <button type="button" disabled={busy} onClick={() => change(account, { active: !account.active })} className="btn btn-line btn-sm">{account.active ? 'Switch off' : 'Switch on'}</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>
      <AccountForm onCreated={(created) => { setHandover(created); setProblem(null); reload() }} onUnclear={reload} />
    </div>
  )
}
