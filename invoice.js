// Shared by the contractor page and the admin dashboard: builds a printable invoice.
// "Download PDF" opens the invoice in a new tab and the print box; choose "Save as PDF" as the printer.

function invEsc(s) {
    return String(s ?? "").replace(/[&<>"']/g, (c) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[c]));
}
function invDmy(s) { return String(s ?? "").replace(/^(\d{4})-(\d\d)-(\d\d)/, "$3/$2/$1"); }
function invMoney(n) { return "\u00A3" + Number(n || 0).toFixed(2); }
function invMulti(s) { return invEsc(s).replace(/\n/g, "<br>"); }

function invoiceHtml(inv) {
    const d = inv.details || {};
    const cfg = window.SITE_CONFIG || {};
    const client = window.CO || cfg.companyName || "Your Company";   // the company the contractor invoices (set in config.js)

    const rows = (inv.days || []).map((x) =>
        `<tr><td>${invDmy(x.date)}</td><td>${new Date(x.date + "T12:00:00").toLocaleDateString("en-GB", { weekday: "long" })}</td>` +
        `<td class="r">${Number(x.hours || 0).toFixed(2)}</td><td class="r">${invMoney(x.rate)}</td><td class="r">${invMoney(x.total)}</td></tr>`).join("");

    const fromLines = [
        "<b>" + invEsc(inv.contractor) + "</b>",
        d.business && invEsc(d.business),
        d.address && invMulti(d.address),
        d.regNo && "Company reg. no: " + invEsc(d.regNo),
        d.vat && "VAT no: " + invEsc(d.vat),
        d.utr && "UTR: " + invEsc(d.utr),
        d.email && invEsc(d.email),
        d.phone && invEsc(d.phone)
    ].filter(Boolean).join("<br>");

    const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Invoice ${invEsc(inv.id || "draft")}</title>
<style>
@page { margin: 14mm; }
body { font-family: Arial, sans-serif; margin: 40px; color: #111; }
h1 { margin: 0 0 4px; }
.parties { display: flex; gap: 40px; margin-top: 18px; line-height: 1.6; }
.parties div { flex: 1; }
table { width: 100%; border-collapse: collapse; margin-top: 22px; }
th, td { border-bottom: 1px solid #ccc; padding: 8px; text-align: left; }
.r { text-align: right; }
.tot td { font-weight: bold; border-top: 2px solid #111; }
.pay { margin-top: 28px; line-height: 1.6; }
</style></head><body>
<h1>INVOICE</h1>
<div>${inv.id ? "Invoice no: " + invEsc(inv.id) : "DRAFT (not yet submitted)"}${inv.submitted ? " &nbsp;|&nbsp; Date: " + invEsc(invDmy(inv.submitted).slice(0, 10)) : ""}</div>
<div class="parties">
<div><b>From</b><br>${fromLines}</div>
<div><b>To</b><br>${invEsc(client)}<br><br><b>Period</b><br>${invDmy(inv.from)} to ${invDmy(inv.to)}</div>
</div>
<table><tr><th>Date</th><th>Day</th><th class="r">Hours</th><th class="r">Rate / hr</th><th class="r">Total</th></tr>${rows}
<tr class="tot"><td colspan="2">Total</td><td class="r">${Number(inv.totalHours || 0).toFixed(2)}</td><td></td><td class="r">${invMoney(inv.totalAmount)}</td></tr></table>
${d.payment ? `<div class="pay"><b>Payment details</b><br>${invMulti(d.payment)}</div>` : ""}
</body></html>`;

    return html;
}

function printInvoice(inv) {
    const w = window.open("", "_blank");
    if (!w) { alert("Please allow pop-ups for this site to download the PDF."); return; }
    w.document.write(invoiceHtml(inv));
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 300);
}
