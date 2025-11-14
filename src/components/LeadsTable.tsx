// src/components/LeadsTable.tsx
import React from "react";
import type { Lead } from "../types";

type StatusRenderer =
  | ((lead: Lead) => React.ReactNode)
  | React.ReactNode
  | undefined;

type Props = {
  rows: Lead[];
  selected: Set<string>;
  onToggle: (id: string) => void;
  onToggleAll: (checked: boolean) => void;
  selectable?: boolean;
  statusCell?: StatusRenderer;
  actions: (lead: Lead) => React.ReactNode;
  showAssignmentColumn?: boolean;
  showCreatedColumn?: boolean;
};

export default function LeadsTable({
  rows,
  selected,
  onToggle,
  onToggleAll,
  selectable = false,
  statusCell,
  actions,
}: Props) {
  // Construimos <col> sin JSX whitespace para evitar text nodes en <colgroup>
  const cols: JSX.Element[] = [];
  if (selectable) cols.push(<col key="sel" style={{ width: 36 }} />);
  cols.push(
    <col key="name" style={{ width: "16%" }} />,
    <col key="email" style={{ width: "18%" }} />,
    <col key="phone" style={{ width: "13%" }} />,
    <col key="industry" style={{ width: "10%" }} />,
    <col key="state" style={{ width: "7%" }} />,
    <col key="website" style={{ width: "14%" }} />,
    <col key="status" style={{ width: "12%" }} />,
    <col key="actions" style={{ width: 180 }} />
  );

  return (
    <div className="overflow-x-hidden">
      <table className="w-full table-fixed border-separate border-spacing-y-3">
        <colgroup>{cols}</colgroup>

        <thead>
          <tr className="text-left text-sm text-slate-600">
            {selectable && (
              <th className="px-2">
                <input
                  type="checkbox"
                  onChange={(e) => onToggleAll(e.currentTarget.checked)}
                />
              </th>
            )}
            <Th>Name</Th>
            <Th>Email</Th>
            <Th>Phone</Th>
            <Th>Industry</Th>
            <Th>State</Th>
            <Th>Website</Th>
            <Th>Status</Th>
            <Th>Actions</Th>
          </tr>
        </thead>

        <tbody>
          {rows.map((lead) => {
            let statusContent: React.ReactNode;
            if (typeof statusCell === "function") {
              statusContent = (statusCell as (l: Lead) => React.ReactNode)(lead);
            } else if (statusCell !== undefined) {
              statusContent = statusCell;
            } else {
              statusContent = (
                <span className="inline-block w-[128px] text-sm">
                  {lead.status ?? "—"}
                </span>
              );
            }

            return (
              <tr key={lead.id} className="align-top bg-white rounded-xl">
                {selectable && (
                  <Td className="px-2">
                    <input
                      type="checkbox"
                      checked={selected.has(lead.id)}
                      onChange={() => onToggle(lead.id)}
                    />
                  </Td>
                )}

                <Td className="truncate">{lead.name}</Td>

                <Td className="truncate break-words">
                  {lead.email ? (
                    <a
                      href={`mailto:${lead.email}`}
                      className="text-slate-700 underline decoration-slate-300 underline-offset-2 hover:text-slate-900"
                    >
                      {lead.email}
                    </a>
                  ) : (
                    <span className="text-slate-400">—</span>
                  )}
                </Td>

                <Td className="truncate">
                  {lead.phone || <span className="text-slate-400">—</span>}
                </Td>
                <Td className="truncate">
                  {lead.industry || <span className="text-slate-400">—</span>}
                </Td>
                <Td className="truncate">
                  {lead.state || <span className="text-slate-400">—</span>}
                </Td>

                <Td className="truncate break-words">
                  {lead.website ? (
                    <a
                      href={
                        lead.website.startsWith("http")
                          ? lead.website
                          : `https://${lead.website}`
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="text-slate-700 underline decoration-slate-300 underline-offset-2 hover:text-slate-900"
                    >
                      {lead.website}
                    </a>
                  ) : (
                    <span className="text-slate-400">—</span>
                  )}
                </Td>

                <Td className="whitespace-nowrap">{statusContent}</Td>

                <Td className="w-[180px] min-w-[180px]">{actions(lead)}</Td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return <th className="pb-2 pr-3 font-medium">{children}</th>;
}

function Td({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <td className={`p-3 border-t border-b border-slate-100 first:rounded-l-xl last:rounded-r-xl ${className}`}>
      {children}
    </td>
  );
}
