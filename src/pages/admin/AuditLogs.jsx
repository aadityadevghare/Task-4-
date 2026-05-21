import React, { useState, useMemo } from 'react';
import { useQuickBite } from '../../store/QuickBiteContext';
import { ShieldCheck, ShieldAlert, Clock, Info, Eye, Search } from 'lucide-react';

export default function AuditLogs() {
  const { auditLogs } = useQuickBite();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSeverity, setSelectedSeverity] = useState('all'); // all, info, warning, security
  const [expandedLogId, setExpandedLogId] = useState(null);

  const filteredLogs = useMemo(() => {
    return auditLogs.filter(log => {
      const matchesSearch = log.actorEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            log.details.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesSeverity = selectedSeverity === 'all' || log.severity === selectedSeverity;

      return matchesSearch && matchesSeverity;
    }).sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [auditLogs, searchTerm, selectedSeverity]);

  const severityColors = {
    info: '#FFC85A',
    warning: '#FF6B35',
    security: '#FF4C4C'
  };

  return (
    <div className="page-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px', paddingBottom: '80px', marginTop: '10px' }}>
      
      <div className="glass-panel" style={{ padding: '24px', borderRadius: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        {/* Header Toolbar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-light)', paddingBottom: '16px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h3 style={{ fontSize: '18px', color: '#FFF' }}>Security Audit Ledger</h3>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Live system transaction logs and actor events</span>
          </div>

          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            {/* Search */}
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <input 
                type="text" 
                placeholder="Search actor or details..." 
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                style={{
                  padding: '8px 12px 8px 32px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(0,0,0,0.2)',
                  border: '1px solid var(--border-light)',
                  color: '#FFF',
                  fontSize: '12px'
                }}
              />
              <Search size={14} style={{ position: 'absolute', left: '10px', color: 'var(--text-muted)' }} />
            </div>

            {/* Severity Filter */}
            <select
              value={selectedSeverity}
              onChange={e => setSelectedSeverity(e.target.value)}
              style={{
                padding: '8px 12px',
                borderRadius: '8px',
                backgroundColor: 'var(--card-surface)',
                border: '1px solid var(--border-light)',
                color: '#FFF',
                fontSize: '12px',
                cursor: 'pointer'
              }}
            >
              <option value="all">All Severities</option>
              <option value="info">Info</option>
              <option value="warning">Warning</option>
              <option value="security">Security</option>
            </select>
          </div>
        </div>

        {/* Tabular logs list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {filteredLogs.length === 0 ? (
            <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--text-secondary)' }}>
              No audit logs matched search filters.
            </div>
          ) : (
            filteredLogs.map(log => {
              const isExpanded = expandedLogId === log.id;
              return (
                <div
                  key={log.id}
                  style={{
                    padding: '16px',
                    borderRadius: '12px',
                    backgroundColor: 'rgba(255,255,255,0.01)',
                    border: '1px solid var(--border-light)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: severityColors[log.severity] }}></div>
                      <span style={{ fontSize: '13px', fontWeight: '700', color: '#FFF' }}>{log.action}</span>
                      <span className="badge" style={{ backgroundColor: 'rgba(255,255,255,0.04)', color: 'var(--text-secondary)', border: 'none', fontSize: '9px' }}>
                        {log.actorRole.replace('_', ' ')}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '11px', color: 'var(--text-secondary)' }}>
                      <span style={{ fontFamily: 'var(--font-mono)' }}>{log.ipAddress}</span>
                      <span>{new Date(log.createdAt).toLocaleTimeString()}</span>
                      <button 
                        onClick={() => setExpandedLogId(isExpanded ? null : log.id)}
                        style={{ color: 'var(--accent-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '2px' }}
                      >
                        <Eye size={12} /> {isExpanded ? 'Hide' : 'Expand'}
                      </button>
                    </div>
                  </div>

                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                    Actor: <strong style={{ color: 'var(--text-primary)' }}>{log.actorEmail}</strong> | {log.details}
                  </div>

                  {/* Expanded Payload view */}
                  {isExpanded && (
                    <div 
                      style={{
                        backgroundColor: 'rgba(0,0,0,0.4)',
                        padding: '12px',
                        borderRadius: '8px',
                        border: '1px solid var(--border-light)',
                        marginTop: '4px'
                      }}
                    >
                      <span style={{ fontSize: '10px', fontWeight: '800', color: 'var(--accent-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Event Payload JSON Metadata</span>
                      <pre style={{ fontSize: '11px', color: 'var(--success)', fontFamily: 'var(--font-mono)', overflowX: 'auto', marginTop: '6px', whiteSpace: 'pre-wrap' }}>
                        {JSON.stringify({
                          logId: log.id,
                          eventTimestamp: log.createdAt,
                          actorId: log.actorEmail,
                          ip: log.ipAddress,
                          severity: log.severity,
                          actionPayloadContext: log.details
                        }, null, 2)}
                      </pre>
                    </div>
                  )}

                </div>
              );
            })
          )}
        </div>

      </div>

    </div>
  );
}
