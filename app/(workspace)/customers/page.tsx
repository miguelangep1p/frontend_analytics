"use client";

import { FormEvent, useState } from "react";
import { Search } from "lucide-react";
import Link from "next/link";
import { EmptyState, ErrorState, LoadingState, PageHeader, Panel, formatDate } from "../../../components/ui";
import { useApi } from "../../../hooks/use-api";
import { Customer, Pagination } from "../../../lib/api";

export default function CustomersPage() {
  const [input, setInput] = useState(""); const [search, setSearch] = useState("");
  const customers = useApi<Pagination<Customer>>(`/customers?limit=50${search ? `&search=${encodeURIComponent(search)}` : ""}`);
  const submit = (event: FormEvent) => { event.preventDefault(); setSearch(input.trim()); };
  return <><PageHeader eyebrow="Audiencia" title="Clientes" actions={<form className="search-control" onSubmit={submit}><Search size={17} /><input aria-label="Buscar por user id" onChange={(e) => setInput(e.target.value)} placeholder="Buscar por user_id" value={input} /></form>} />
    <Panel>{customers.loading ? <LoadingState /> : customers.error ? <ErrorState message={customers.error} retry={customers.reload} /> : !customers.data?.data.length ? <EmptyState title="Sin clientes" description="Los clientes se crean al importar eventos validos." /> : <div className="table-wrap"><table><thead><tr><th>User ID</th><th>Eventos</th><th>Primer evento</th><th>Ultimo evento</th></tr></thead><tbody>{customers.data.data.map((customer) => <tr key={customer.id}><td><Link className="table-link" href={`/customers/${customer.externalUserId}`}>{customer.externalUserId}</Link></td><td>{customer.totalEvents}</td><td>{formatDate(customer.firstEventAt)}</td><td>{formatDate(customer.lastEventAt)}</td></tr>)}</tbody></table></div>}</Panel>
  </>;
}
