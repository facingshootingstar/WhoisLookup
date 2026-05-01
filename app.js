// WhoisLookup — Domain Info Checker (DNS via public APIs)
async function lookup() {
    const domain = document.getElementById('domain').value.trim().replace(/^https?:\/\//, '').replace(/\/.*/, '');
    if (!domain) return;
    document.getElementById('loading').classList.remove('hidden');
    document.getElementById('results').innerHTML = '';

    try {
        // DNS records via DNS-over-HTTPS
        const types = ['A', 'AAAA', 'MX', 'NS', 'TXT', 'CNAME'];
        const dnsResults = {};
        
        await Promise.allSettled(types.map(async type => {
            try {
                const res = await fetch(`https://dns.google/resolve?name=${domain}&type=${type}`);
                const data = await res.json();
                if (data.Answer) dnsResults[type] = data.Answer.map(a => a.data);
            } catch (e) { /* skip */ }
        }));

        let html = `<div class="result-card"><h3>🌐 Domain: ${domain}</h3>`;
        
        // IP addresses
        if (dnsResults.A) {
            html += `<div class="info-row"><span class="info-label">IPv4 Address</span><span class="info-val">${dnsResults.A.join(', ')}</span></div>`;
        }
        if (dnsResults.AAAA) {
            html += `<div class="info-row"><span class="info-label">IPv6 Address</span><span class="info-val">${dnsResults.AAAA[0]}</span></div>`;
        }
        html += '</div>';

        // Nameservers
        if (dnsResults.NS) {
            html += `<div class="result-card"><h3>📋 Nameservers</h3>${dnsResults.NS.map(ns => `<div class="info-row"><span class="info-val">${ns}</span></div>`).join('')}</div>`;
        }

        // MX Records
        if (dnsResults.MX) {
            html += `<div class="result-card"><h3>✉️ Mail Servers (MX)</h3>${dnsResults.MX.map(mx => `<div class="info-row"><span class="info-val">${mx}</span></div>`).join('')}</div>`;
        }

        // TXT Records
        if (dnsResults.TXT) {
            html += `<div class="result-card"><h3>📝 TXT Records</h3><div class="dns-records">${dnsResults.TXT.map(t => t.replace(/"/g, '')).join('\n')}</div></div>`;
        }

        // CNAME
        if (dnsResults.CNAME) {
            html += `<div class="result-card"><h3>🔗 CNAME</h3><div class="info-row"><span class="info-val">${dnsResults.CNAME.join(', ')}</span></div></div>`;
        }

        // HTTP check
        try {
            const httpRes = await fetch(`https://${domain}`, {mode: 'no-cors'});
            html += `<div class="result-card"><h3>🔒 HTTPS</h3><div class="info-row"><span class="info-label">Status</span><span class="info-val" style="color:#22c55e">✅ Reachable</span></div></div>`;
        } catch (e) {
            html += `<div class="result-card"><h3>🔒 HTTPS</h3><div class="info-row"><span class="info-label">Status</span><span class="info-val" style="color:#ef4444">❌ Unreachable / CORS blocked</span></div></div>`;
        }

        document.getElementById('results').innerHTML = html || '<div style="text-align:center;color:var(--text3);padding:32px">No DNS records found</div>';
    } catch (e) {
        document.getElementById('results').innerHTML = '<div style="text-align:center;color:#ef4444;padding:32px">Error looking up domain</div>';
    }
    document.getElementById('loading').classList.add('hidden');
}

document.getElementById('domain').addEventListener('keydown', e => { if (e.key === 'Enter') lookup(); });
