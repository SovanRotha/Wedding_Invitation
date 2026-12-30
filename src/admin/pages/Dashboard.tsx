"use client";

import Link from "next/link";
import { PartsBar, VisitsChart } from "../charts";
import { when } from "../format";
import { useResource } from "../hooks";
import { useCan, useUser } from "../session";
import type { DashboardData } from "../types";
import { Badge, Card, Empty, Failed, Loading, PageHeader } from "../ui";
import { dietNames } from "../diets";

export function Dashboard() {
  const user = useUser();
  const seesGuests = useCan("guests");
  const { data, error, reload } = useResource<{ data: DashboardData }>("/dashboard");
  if (!data) return error ? <Failed message={error} retry={reload} /> : <Loading rows={6} />;

  const { daysLeft, visits, visitsByDay, guests, seats, rsvp, wishes, wishesHidden, recentRsvps, recentWishes } = data.data;
  const countdown = daysLeft === null ? "Add the wedding date to start the countdown." : daysLeft > 1 ? `${daysLeft} days until the wedding.` : daysLeft === 1 ? "The wedding is tomorrow." : daysLeft === 0 ? "The wedding is today. Congratulations!" : "The wedding has taken place.";
  const stats = [
    { label: "Expected attendees", value: rsvp.expected, note: "people coming, from accepted replies" },
    { label: "Guests invited", value: guests, note: `${seats} seats reserved` },
    { label: "Confirmed", value: rsvp.confirmed, note: "replies" },
    { label: "Declined", value: rsvp.declined, note: "replies" },
    { label: "Pending", value: rsvp.pending, note: "invited, no reply yet" },
    { label: "Invitation visits", value: visits, note: "since launch" },
    { label: "Guestbook messages", value: wishes, note: wishesHidden ? `${wishesHidden} hidden or waiting` : "all shown" },
  ];
  const diets = Object.entries(rsvp.diets) as [keyof typeof dietNames, number][];
  const recentVisits = visitsByDay.reduce((sum, d) => sum + d.total, 0);

  return (
    <>
      <PageHeader title={`Welcome, ${user.name.split(" ")[0]}`} intro={countdown} />
      <dl className="mb-6 grid grid-cols-2 gap-px border border-gold/35 bg-gold/35 lg:grid-cols-4">
        {stats.map((s, i) => (
          <div key={s.label} className={`flex flex-col bg-white p-5 sm:p-6 ${i === 0 ? "col-span-2 lg:row-span-1" : ""}`}>
            <dt className="text-[0.9375rem] text-ink/80">{s.label}</dt>
            <dd className={`mt-1 leading-tight ${i === 0 ? "text-5xl text-bronze" : "text-3xl"}`}>{s.value.toLocaleString("en")}</dd>
            <dd className="mt-1 text-sm text-ink/65">{s.note}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-x-6 lg:grid-cols-[1.6fr_1fr]">
        <Card title="Visits, last 30 days" hint={`${recentVisits} visits. Each guest counts once per browser session.`}>
          {recentVisits ? (
            <>
              <VisitsChart days={visitsByDay} />
              <details className="mt-4 text-[0.9375rem]">
                <summary className="min-h-11 content-center text-bronze">Show as a table</summary>
                <table className="mt-2 w-full">
                  <thead>
                    <tr className="text-left text-sm text-ink/65">
                      <th scope="col" className="font-normal">Day</th>
                      <th scope="col" className="text-right font-normal">Visits</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visitsByDay.filter((d) => d.total).map((d) => (
                      <tr key={d.day} className="border-t border-gold/25">
                        <td className="py-1">{d.day}</td>
                        <td className="text-right tabular-nums">{d.total}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </details>
            </>
          ) : (
            <Empty title="No visits yet">Share the invitation and they will appear here.</Empty>
          )}
        </Card>
        <Card title="Replies">
          <PartsBar
            label="Replies"
            parts={[
              { name: "Confirmed", value: rsvp.confirmed, color: "#a87c1f" },
              { name: "Declined", value: rsvp.declined, color: "#b5533f" },
              { name: "Pending", value: rsvp.pending, color: "#cfc6b8" },
            ]}
          />
          {diets.length > 0 && (
            <>
              <h3 className="mt-6 text-xl">Dietary requests</h3>
              <ul className="mt-2">
                {diets.map(([diet, total]) => (
                  <li key={diet} className="flex justify-between border-t border-gold/30 py-2 text-[0.9375rem]">
                    {dietNames[diet]}
                    <span className="tabular-nums">{total}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>
      </div>

      {seesGuests && (
        <div className="grid gap-x-6 lg:grid-cols-2">
          <Card title="Latest replies" actions={<Link href="/admin/rsvps" className="min-h-11 content-center text-bronze underline underline-offset-4">All replies</Link>}>
            {recentRsvps.length ? (
              <ul>
                {recentRsvps.map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-4 border-t border-gold/30 py-3">
                    <div className="min-w-0">
                      <p className="truncate font-display text-lg leading-snug">{r.name}</p>
                      <p className="text-sm text-ink/65">{when(r.updated_at)}</p>
                    </div>
                    {r.attending ? <Badge tone="gold">Coming, {r.party_size}</Badge> : <Badge tone="red">Declined</Badge>}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-ink/70">Replies will appear here as they arrive.</p>
            )}
          </Card>
          <Card title="Latest wishes" actions={<Link href="/admin/guestbook" className="min-h-11 content-center text-bronze underline underline-offset-4">Guestbook</Link>}>
            {recentWishes.length ? (
              <ul>
                {recentWishes.map((w) => (
                  <li key={w.id} className="border-t border-gold/30 py-3">
                    <p className="line-clamp-2 font-display text-lg leading-snug">{w.message}</p>
                    <p className="mt-1 text-sm text-ink/65">
                      {w.name}
                      {!w.approved && " (hidden)"}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-ink/70">Guests have not written anything yet.</p>
            )}
          </Card>
        </div>
      )}
    </>
  );
}
