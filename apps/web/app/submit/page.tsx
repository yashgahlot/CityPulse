"use client";

import { useEffect, useState } from "react";
import { ApiError, apiFetch } from "@/lib/api";
import type { CatalogResponse, Category, ServiceRequest } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { ProtectedPage } from "@/components/layout/protected-page";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { useAuth } from "@/components/layout/auth-provider";

type ValidationIssue = {
  msg?: string;
  path?: string;
};

function extractValidationMessages(details: unknown) {
  if (!Array.isArray(details)) {
    return [];
  }

  const messages = details
    .map((issue) => {
      if (!issue || typeof issue !== "object") {
        return null;
      }

      const { msg, path } = issue as ValidationIssue;
      if (!msg) {
        return null;
      }

      if (path && path !== "_error") {
        return `${path}: ${msg}`;
      }

      return msg;
    })
    .filter((message): message is string => Boolean(message));

  return Array.from(new Set(messages));
}

function validateForm(form: {
  title: string;
  description: string;
  categoryId: string;
  addressLine: string;
  latitude: string;
  longitude: string;
}) {
  const issues: string[] = [];

  if (form.title.trim().length < 5) {
    issues.push("Title must be at least 5 characters.");
  }

  if (form.description.trim().length < 10) {
    issues.push("Description must be at least 10 characters.");
  }

  if (!form.categoryId) {
    issues.push("Please select a service category.");
  }

  if (form.addressLine.trim().length < 5) {
    issues.push("Address or nearest landmark must be at least 5 characters.");
  }

  const hasLatitude = Boolean(form.latitude.trim());
  const hasLongitude = Boolean(form.longitude.trim());

  if (hasLatitude !== hasLongitude) {
    issues.push("Enter both latitude and longitude, or leave both blank.");
  }

  if (hasLatitude) {
    const latitude = Number(form.latitude);
    const longitude = Number(form.longitude);

    if (Number.isNaN(latitude) || latitude < -90 || latitude > 90) {
      issues.push("Latitude must be between -90 and 90.");
    }

    if (Number.isNaN(longitude) || longitude < -180 || longitude > 180) {
      issues.push("Longitude must be between -180 and 180.");
    }
  }

  return issues;
}

export default function SubmitPage() {
  const { token, user } = useAuth();
  const [catalog, setCatalog] = useState<CatalogResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [success, setSuccess] = useState<ServiceRequest | null>(null);
  const [form, setForm] = useState({
    title: "",
    description: "",
    categoryId: "",
    priority: "medium",
    addressLine: "",
    latitude: "",
    longitude: "",
    image: null as File | null,
  });

  useEffect(() => {
    let active = true;

    const loadCatalog = async () => {
      const response = await apiFetch<CatalogResponse>("/api/public/catalog");
      if (active) {
        setCatalog(response);
      }
    };

    void loadCatalog();

    return () => {
      active = false;
    };
  }, []);

  const selectedCategory: Category | undefined = (catalog?.categories ?? []).find(
    (category) => category.id === Number(form.categoryId),
  );

  return (
    <ProtectedPage allowedRoles={["citizen"]}>
      <DashboardShell
        title="Submit Service Request"
        subtitle="Capture the issue with enough detail for automatic routing, field prep, and public tracking."
      >
        <div className="grid gap-8 lg:grid-cols-[1.15fr,0.85fr]">
          <form
            className="panel space-y-5"
            onSubmit={async (event) => {
              event.preventDefault();
              if (!token) return;

              setBusy(true);
              setError(null);
              setValidationErrors([]);

              const clientIssues = validateForm(form);
              if (clientIssues.length > 0) {
                setValidationErrors(clientIssues);
                setBusy(false);
                return;
              }

              const payload = new FormData();
              payload.append("title", form.title);
              payload.append("description", form.description);
              payload.append("categoryId", form.categoryId);
              payload.append("priority", form.priority);
              payload.append("addressLine", form.addressLine);
              if (form.latitude) payload.append("latitude", form.latitude);
              if (form.longitude) payload.append("longitude", form.longitude);
              if (form.image) payload.append("image", form.image);

              try {
                const response = await apiFetch<ServiceRequest>("/api/requests", {
                  method: "POST",
                  body: payload,
                  token,
                });
                setSuccess(response);
                setForm({
                  title: "",
                  description: "",
                  categoryId: "",
                  priority: "medium",
                  addressLine: "",
                  latitude: "",
                  longitude: "",
                  image: null,
                });
              } catch (issue) {
                if (issue instanceof ApiError) {
                  const issues = extractValidationMessages(issue.details);
                  if (issues.length > 0) {
                    setValidationErrors(issues);
                  } else {
                    setError(issue.message);
                  }
                } else {
                  setError("Unable to submit the request right now.");
                }
              } finally {
                setBusy(false);
              }
            }}
          >
            <div>
              <div className="eyebrow">Resident form</div>
              <h2 className="section-title">Describe the issue clearly</h2>
            </div>
            <label className="space-y-2 text-sm text-civic-slate">
              Title
              <input
                className="field"
                value={form.title}
                onChange={(event) =>
                  setForm((current) => ({ ...current, title: event.target.value }))
                }
                placeholder="Example: Large pothole near school crossing"
              />
            </label>
            <label className="space-y-2 text-sm text-civic-slate">
              Description
              <textarea
                className="field min-h-40"
                value={form.description}
                onChange={(event) =>
                  setForm((current) => ({ ...current, description: event.target.value }))
                }
                placeholder="What is happening, how urgent is it, and what should crews know before arrival?"
              />
            </label>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="space-y-2 text-sm text-civic-slate">
                Category
                <select
                  className="field"
                  value={form.categoryId}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, categoryId: event.target.value }))
                  }
                >
                  <option value="">Select issue category</option>
                  {(catalog?.categories ?? []).map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-2 text-sm text-civic-slate">
                Priority
                <select
                  className="field"
                  value={form.priority}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, priority: event.target.value }))
                  }
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </label>
            </div>
            <label className="space-y-2 text-sm text-civic-slate">
              Address or nearest landmark
              <input
                className="field"
                value={form.addressLine}
                onChange={(event) =>
                  setForm((current) => ({ ...current, addressLine: event.target.value }))
                }
                placeholder="142 Harbour Avenue"
              />
            </label>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="space-y-2 text-sm text-civic-slate">
                Latitude
                <input
                  className="field"
                  value={form.latitude}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, latitude: event.target.value }))
                  }
                  placeholder="44.648800"
                />
              </label>
              <label className="space-y-2 text-sm text-civic-slate">
                Longitude
                <input
                  className="field"
                  value={form.longitude}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, longitude: event.target.value }))
                  }
                  placeholder="-63.575200"
                />
              </label>
            </div>
            <label className="space-y-2 text-sm text-civic-slate">
              Photo evidence
              <input
                className="field file:mr-4 file:rounded-full file:border-0 file:bg-civic-ink file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white"
                type="file"
                accept="image/*"
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    image: event.target.files?.[0] ?? null,
                  }))
                }
              />
            </label>
            {error ? (
              <div className="rounded-[1.25rem] bg-[#fde2e1] px-4 py-3 text-sm text-civic-rose">
                {error}
              </div>
            ) : null}
            {validationErrors.length > 0 ? (
              <div className="rounded-[1.25rem] bg-[#fff4dc] px-4 py-3 text-sm text-[#7a5a17]">
                <div className="font-semibold text-civic-ink">Please fix the following:</div>
                <ul className="mt-2 list-disc pl-5">
                  {validationErrors.map((issue) => (
                    <li key={issue}>{issue}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            <Button type="submit" disabled={busy || !user}>
              {busy ? "Submitting..." : "Submit request"}
            </Button>
          </form>

          <div className="space-y-8">
            <section className="panel">
              <div className="eyebrow">Routing preview</div>
              <h3 className="section-title">How this request will move</h3>
              {selectedCategory ? (
                <div className="mt-5 space-y-4 text-sm text-civic-slate">
                  <div className="rounded-[1.5rem] bg-civic-sand/60 p-4">
                    <div className="font-semibold text-civic-ink">{selectedCategory.name}</div>
                    <div className="mt-2">{selectedCategory.description}</div>
                  </div>
                  <div>
                    Default department:{" "}
                    <span className="font-semibold text-civic-ink">
                      {selectedCategory.department.name}
                    </span>
                  </div>
                  <div>
                    Default SLA:{" "}
                    <span className="font-semibold text-civic-ink">
                      {selectedCategory.slaHours} hours
                    </span>
                  </div>
                  <div>
                    Default priority:{" "}
                    <span className="font-semibold text-civic-ink">
                      {selectedCategory.defaultPriority}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="mt-5 text-sm text-civic-slate">
                  Choose a category to preview routing rules and service expectations.
                </div>
              )}
            </section>

            <section className="panel">
              <div className="eyebrow">Submission result</div>
              <h3 className="section-title">Your latest request</h3>
              {success ? (
                <div className="mt-5 space-y-3 text-sm text-civic-slate">
                  <div className="rounded-[1.5rem] bg-[#dbf3e8] p-4 text-civic-pine">
                    Request submitted successfully.
                  </div>
                  <div>
                    Request code:{" "}
                    <span className="font-semibold text-civic-ink">
                      {success.requestCode}
                    </span>
                  </div>
                  <div>
                    Routed department:{" "}
                    <span className="font-semibold text-civic-ink">
                      {success.department?.name ?? "Pending"}
                    </span>
                  </div>
                  <div>
                    Current status:{" "}
                    <span className="font-semibold text-civic-ink">{success.status}</span>
                  </div>
                </div>
              ) : (
                <div className="mt-5 text-sm text-civic-slate">
                  Submitted requests appear here with the generated tracking ID.
                </div>
              )}
            </section>
          </div>
        </div>
      </DashboardShell>
    </ProtectedPage>
  );
}
