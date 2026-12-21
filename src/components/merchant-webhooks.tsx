import React, { useState, useEffect } from "react";
import { api, ApiWebhook, checkWebhookUrl } from "../lib/api";

const AVAILABLE_EVENTS = [
  "mandate.subscribed",
  "mandate.charged",
  "mandate.paused",
  "mandate.cancelled",
  "mandate.completed",
];

interface MerchantWebhooksProps {
  merchantAddress: string;
}

export function MerchantWebhooks({ merchantAddress }: MerchantWebhooksProps) {
  const [webhooks, setWebhooks] = useState<ApiWebhook[]>([]);
  const [loading, setLoading] = useState(false);
  const [url, setUrl] = useState("");
  const [selectedEvents, setSelectedEvents] = useState<string[]>(["mandate.charged"]);
  const [secret, setSecret] = useState("whsec_" + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15));
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const loadWebhooks = async () => {
    setLoading(true);
    const list = await api.webhooks(merchantAddress);
    if (list) {
      setWebhooks(list);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadWebhooks();
  }, [merchantAddress]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    const urlCheck = checkWebhookUrl(url);
    if (!urlCheck.ok) {
      setError(urlCheck.message);
      return;
    }

    if (selectedEvents.length === 0) {
      setError("Select at least one event type.");
      return;
    }

    const created = await api.addWebhook(merchantAddress, {
      url: urlCheck.url,
      events: selectedEvents,
    });

    if (created) {
      setSuccessMessage("Webhook endpoint created successfully.");
      setUrl("");
      setSecret(created.secret || secret);
      loadWebhooks();
    } else {
      setError("Failed to create webhook endpoint.");
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    const ok = await api.deleteWebhook(merchantAddress, id);
    if (ok) {
      setSuccessMessage("Webhook deleted.");
      loadWebhooks();
    } else {
      setError("Failed to delete webhook.");
    }
  };

  const handleTest = async (id: string) => {
    setError(null);
    setSuccessMessage(null);
    const res = await api.testWebhook(merchantAddress, id);
    if (res) {
      setSuccessMessage("Test event sent successfully.");
    } else {
      setError("Failed to send test event.");
    }
  };

  const toggleEvent = (ev: string) => {
    if (selectedEvents.includes(ev)) {
      setSelectedEvents(selectedEvents.filter((e) => e !== ev));
    } else {
      setSelectedEvents([...selectedEvents, ev]);
    }
  };

  const copySecret = () => {
    navigator.clipboard.writeText(secret);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Add Webhook Endpoint</h3>
        {error && <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded">{error}</div>}
        {successMessage && <div className="mb-4 p-3 bg-green-50 text-green-700 text-sm rounded">{successMessage}</div>}

        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label htmlFor="webhook-url" className="block text-sm font-medium text-gray-700">Endpoint URL</label>
            <input
              id="webhook-url"
              type="url"
              required
              placeholder="https://example.com/webhook"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 text-sm"
            />
          </div>

          <div>
            <span className="block text-sm font-medium text-gray-700 mb-2">Event Types (Multi-select)</span>
            <div className="space-y-2">
              {AVAILABLE_EVENTS.map((ev) => (
                <label key={ev} className="flex items-center space-x-2 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={selectedEvents.includes(ev)}
                    onChange={() => toggleEvent(ev)}
                    className="h-4 w-4 text-indigo-600 border-gray-300 rounded"
                  />
                  <span>{ev}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="signing-secret" className="block text-sm font-medium text-gray-700">Signing Secret</label>
            <div className="mt-1 flex rounded-md shadow-sm">
              <input
                id="signing-secret"
                type="text"
                readOnly
                value={secret}
                className="flex-1 border border-gray-300 rounded-l-md bg-gray-50 p-2 text-sm font-mono"
              />
              <button
                type="button"
                onClick={copySecret}
                className="inline-flex items-center px-4 py-2 border border-l-0 border-gray-300 text-sm font-medium rounded-r-md text-gray-700 bg-gray-50 hover:bg-gray-100"
              >
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
            <p className="mt-1 text-xs text-gray-500">Auto-generated signing secret for verification.</p>
          </div>

          <button
            type="submit"
            className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
          >
            Add Endpoint
          </button>
        </form>
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Configured Endpoints</h3>
        {loading ? (
          <p className="text-sm text-gray-500">Loading webhooks...</p>
        ) : webhooks.length === 0 ? (
          <p className="text-sm text-gray-500">No webhook endpoints configured.</p>
        ) : (
          <ul className="divide-y divide-gray-200">
            {webhooks.map((wh) => (
              <li key={wh.id} className="py-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">{wh.url}</p>
                  <p className="text-xs text-gray-500">Events: {wh.events.join(", ")}</p>
                </div>
                <div className="flex space-x-2">
                  <button
                    type="button"
                    onClick={() => handleTest(wh.id)}
                    className="inline-flex items-center px-3 py-1.5 border border-gray-300 shadow-sm text-xs font-medium rounded text-gray-700 bg-white hover:bg-gray-50"
                  >
                    Send test event
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(wh.id)}
                    className="inline-flex items-center px-3 py-1.5 border border-transparent shadow-sm text-xs font-medium rounded text-white bg-red-600 hover:bg-red-700"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
