import { useState } from 'react';
import type { Language } from '../data/types';

interface Props {
  caseId: string;
  lang: Language;
}

export function ArchitectureDiagram({ caseId, lang }: Props) {
  const isPt = lang === 'pt';

  switch (caseId) {
    case 'idempotent-deposits':
      return <IdempotencyFlow isPt={isPt} />;
    case 'batch-speedup':
      return <SyncVsAsyncFlow isPt={isPt} />;
    case 'quarkus-memory':
      return <JvmKubernetesFlow isPt={isPt} />;
    case 'kafka-dlq':
      return <KafkaDlqFlow isPt={isPt} />;
    case 'security-hardening':
      return <EdgeSecurityFlow isPt={isPt} />;
    case 'outbox-cdc':
      return <OutboxCdcFlow isPt={isPt} />;
    default:
      return null;
  }
}

/* ==========================================================================
   1. IDEMPOTENCY FLOW — Interactive 3-Scenario Simulation
   ========================================================================== */
function IdempotencyFlow({ isPt }: { isPt: boolean }) {
  const [scenario, setScenario] = useState<'first' | 'race' | 'replay'>('first');

  const statusText = {
    first: isPt
      ? '1ª execução (tId=A9F2): grava registro PENDENT, valida regras, publica contabilidade no Kafka e credita a conta uma única vez.'
      : '1st execution (tId=A9F2): persists PENDENT lock, validates rules, publishes accounting event to Kafka, and credits account once.',
    race: isPt
      ? 'Retry concorrente em voo (mesmo tId=A9F2): bloqueado instantaneamente pelo índice único (transactionId + PENDENT) no MongoDB — zero duplo crédito.'
      : 'Concurrent in-flight retry (same tId=A9F2): blocked immediately by MongoDB unique index (transactionId + PENDENT) — zero double credit.',
    replay: isPt
      ? 'Reenvio após conclusão (tId=A9F2 já em SUCCESS): curto-circuito idempotente retorna confirmação segura sem reprocessar Kafka nem conta.'
      : 'Post-completion retry (tId=A9F2 already SUCCESS): idempotent short-circuit returns safe confirmation without re-crediting.',
  };

  return (
    <div className="diagram-shell">
      <div className="diagram-header">
        <span className="diagram-title mono">
          {isPt
            ? 'SIMULADOR INTERATIVO · FLUXO IDEMPOTENTE (R$ 100M/DIA)'
            : 'INTERACTIVE FLOW · IDEMPOTENT DEPOSIT PIPELINE (R$ 100M/DAY)'}
        </span>
        <div className="diagram-tabs mono" role="tablist">
          <button
            type="button"
            className={scenario === 'first' ? 'active' : ''}
            onClick={() => setScenario('first')}
          >
            {isPt ? '1ª Requisição' : '1st Request'}
          </button>
          <button
            type="button"
            className={scenario === 'race' ? 'active' : ''}
            onClick={() => setScenario('race')}
          >
            {isPt ? 'Retry Concorrente' : 'Concurrent Retry'}
          </button>
          <button
            type="button"
            className={scenario === 'replay' ? 'active' : ''}
            onClick={() => setScenario('replay')}
          >
            {isPt ? 'Já Concluída' : 'Already SUCCESS'}
          </button>
        </div>
      </div>

      <div className="diagram-canvas">
        <div className="flow-row">
          <div className="flow-node active-node">
            <span className="node-kicker mono">POST /deposit</span>
            <strong>{isPt ? 'Parceiro' : 'Partner API'}</strong>
            <span className="node-sub mono">tId: A9F2</span>
          </div>

          <span className="flow-connector mono">→</span>

          <div
            className={`flow-node ${
              scenario === 'race'
                ? 'danger-node'
                : scenario === 'replay'
                  ? 'warn-node'
                  : 'active-node'
            }`}
          >
            <span className="node-kicker mono">MONGODB GUARD</span>
            <strong>{isPt ? 'Índice Único' : 'Unique Index'}</strong>
            <span className="node-sub mono">
              {scenario === 'race'
                ? isPt
                  ? '✕ Bloqueado (PENDENT)'
                  : '✕ Blocked (PENDENT)'
                : scenario === 'replay'
                  ? isPt
                    ? '↺ Já em SUCCESS'
                    : '↺ Already SUCCESS'
                  : isPt
                    ? '✓ Lock PENDENT'
                    : '✓ Lock PENDENT'}
            </span>
          </div>

          <span className="flow-connector mono">
            {scenario === 'first' ? '→' : '✕'}
          </span>

          <div className={`flow-node ${scenario === 'first' ? 'active-node' : 'dim-node'}`}>
            <span className="node-kicker mono">RULES ENGINE</span>
            <strong>{isPt ? 'Validações' : 'Validations'}</strong>
            <span className="node-sub mono">
              {isPt ? 'Limite · Cofre · 1x/dia' : 'Limit · Vault · 1x/day'}
            </span>
          </div>

          <span className="flow-connector mono">
            {scenario === 'first' ? '→' : '·'}
          </span>

          <div className={`flow-node ${scenario === 'first' ? 'active-node' : 'dim-node'}`}>
            <span className="node-kicker mono">APACHE KAFKA</span>
            <strong>{isPt ? 'Contabilidade' : 'Accounting'}</strong>
            <span className="node-sub mono">
              {isPt ? 'Evento contábil' : 'Ledger event'}
            </span>
          </div>

          <span className="flow-connector mono">
            {scenario === 'first' ? '→' : '·'}
          </span>

          <div className={`flow-node ${scenario === 'first' ? 'success-node' : 'dim-node'}`}>
            <span className="node-kicker mono">ATOMIC TX</span>
            <strong>{isPt ? 'Crédito em Conta' : 'Account Credit'}</strong>
            <span className="node-sub mono">
              {scenario === 'first' ? '✓ Status: SUCCESS' : isPt ? 'Não re-executado' : 'Skipped safely'}
            </span>
          </div>
        </div>
      </div>

      <p className={`diagram-caption ${scenario === 'race' ? 'caption-danger' : 'caption-ok'}`}>
        {statusText[scenario]}
      </p>
    </div>
  );
}

/* ==========================================================================
   2. SYNC VS ASYNC REDESIGN (~1h30 → ~1 min)
   ========================================================================== */
function SyncVsAsyncFlow({ isPt }: { isPt: boolean }) {
  const [mode, setMode] = useState<'compare' | 'sync' | 'async'>('compare');

  return (
    <div className="diagram-shell">
      <div className="diagram-header">
        <span className="diagram-title mono">
          {isPt
            ? 'ANTES VS. DEPOIS · PROCESSAMENTO DE 2.000 COFRES (4.000 CHAMADAS)'
            : 'BEFORE VS. AFTER · 2,000 VAULTS BATCH (4,000 EXTERNAL CALLS)'}
        </span>
        <div className="diagram-tabs mono" role="tablist">
          <button
            type="button"
            className={mode === 'compare' ? 'active' : ''}
            onClick={() => setMode('compare')}
          >
            {isPt ? 'Comparação' : 'Side-by-Side'}
          </button>
          <button
            type="button"
            className={mode === 'sync' ? 'active' : ''}
            onClick={() => setMode('sync')}
          >
            {isPt ? 'Antes (Sync)' : 'Before (Sync)'}
          </button>
          <button
            type="button"
            className={mode === 'async' ? 'active' : ''}
            onClick={() => setMode('async')}
          >
            {isPt ? 'Depois (Async)' : 'After (Async)'}
          </button>
        </div>
      </div>

      <div className="diagram-canvas">
        <div className={`compare-grid ${mode !== 'compare' ? 'single-col' : ''}`}>
          {(mode === 'compare' || mode === 'sync') && (
            <div className="compare-box">
              <div className="compare-box-head mono">
                <span className="badge-danger">
                  {isPt ? 'ANTES · SÍNCRONO BLOQUEANTE' : 'BEFORE · BLOCKING SYNC'}
                </span>
                <strong>~90 min (~1h30)</strong>
              </div>

              <div className="sync-chain mono">
                <div className="sync-block">
                  {isPt ? 'Cofre #1 (Recolhimento → Saldo)' : 'Vault #1 (Settlement → Balance)'}
                </div>
                <span className="sync-wait">↓ {isPt ? 'espera I/O' : 'blocks on I/O'}</span>
                <div className="sync-block">
                  {isPt ? 'Cofre #2 (Recolhimento → Saldo)' : 'Vault #2 (Settlement → Balance)'}
                </div>
                <span className="sync-wait">↓ ... × 2.000</span>
                <div className="sync-block">
                  {isPt ? 'Cofre #2000 (Thread única)' : 'Vault #2000 (Single Thread)'}
                </div>
              </div>

              <div className="latency-meter">
                <div className="meter-track">
                  <div className="meter-fill meter-slow" style={{ width: '100%' }} />
                </div>
                <span className="mono">~5.400s (100% {isPt ? 'sequencial' : 'sequential'})</span>
              </div>
            </div>
          )}

          {(mode === 'compare' || mode === 'async') && (
            <div className="compare-box">
              <div className="compare-box-head mono">
                <span className="badge-success">
                  {isPt ? 'DEPOIS · ASYNC CONCORRENTE' : 'AFTER · CONCURRENT ASYNC'}
                </span>
                <strong>~1 min (~90x–100x)</strong>
              </div>

              <div className="async-lanes mono">
                <div className="async-pool-box">
                  <span>ExecutorService ({isPt ? 'Pool + Fila Limitada' : 'Bounded Pool + Queue'})</span>
                </div>
                <div className="lanes-grid">
                  <div className="lane-pill">CompletableFuture · #1..N</div>
                  <div className="lane-pill">CompletableFuture · #N+1..</div>
                  <div className="lane-pill">CompletableFuture · #...2000</div>
                </div>
                <div className="backoff-bar">
                  {isPt ? 'Retry Backoff Progressivo:' : 'Progressive Backoff Retry:'}{' '}
                  <strong>1m → 3m → 5m → 10m</strong>
                </div>
              </div>

              <div className="latency-meter">
                <div className="meter-track">
                  <div className="meter-fill meter-fast" style={{ width: '4%' }} />
                </div>
                <span className="mono">~60s ({isPt ? 'execução paralela controlada' : 'bounded parallel I/O'})</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   3. JVM & KUBERNETES CGROUPS V2 MEMORY FLOW (-50% RAM)
   ========================================================================== */
function JvmKubernetesFlow({ isPt }: { isPt: boolean }) {
  const [state, setState] = useState<'crash' | 'fixed'>('crash');

  return (
    <div className="diagram-shell">
      <div className="diagram-header">
        <span className="diagram-title mono">
          {isPt
            ? 'DIAGNÓSTICO JVM × KUBERNETES (CGROUPS V2 · 30 SERVIÇOS QUARKUS)'
            : 'JVM × KUBERNETES ERGONOMICS (CGROUPS V2 · 30 QUARKUS SERVICES)'}
        </span>
        <div className="diagram-tabs mono" role="tablist">
          <button
            type="button"
            className={state === 'crash' ? 'active' : ''}
            onClick={() => setState('crash')}
          >
            {isPt ? 'Causa do Crash' : 'Crash Root Cause'}
          </button>
          <button
            type="button"
            className={state === 'fixed' ? 'active' : ''}
            onClick={() => setState('fixed')}
          >
            {isPt ? 'Solução (-50% RAM)' : 'Fixed (-50% RAM)'}
          </button>
        </div>
      </div>

      <div className="diagram-canvas">
        <div className="k8s-diagram">
          <div className="k8s-bar-group">
            <div className="k8s-labels mono">
              <span>
                {state === 'crash'
                  ? isPt
                    ? 'Dockerfile fixo: Min/MaxRAMPercentage=40% (lido sobre K8s limits) + SerialGC'
                    : 'Hardcoded Dockerfile: Min/MaxRAMPercentage=40% (against K8s limits) + SerialGC'
                  : isPt
                    ? 'Deploy parametrizado por serviço (devconsole) alinhado ao limit real'
                    : 'Parameterized per-service deployment config aligned to container limits'}
              </span>
              <span className={state === 'crash' ? 'badge-danger' : 'badge-success'}>
                {state === 'crash' ? 'OOMKilled / CrashLoop' : isPt ? 'Estável · Até -50% RAM' : 'Stable · Up to -50% RAM'}
              </span>
            </div>

            <div className="ram-meter">
              <div
                className={`ram-used ${state === 'crash' ? 'ram-overflow' : 'ram-healthy'}`}
                style={{ width: state === 'crash' ? '96%' : '48%' }}
              >
                <span className="mono">
                  {state === 'crash'
                    ? isPt
                      ? 'Old Gen cresce sem pressão de GC → Pod derrubado'
                      : 'Old Gen climbs without GC pressure → Pod OOMKilled'
                    : isPt
                      ? 'Heap compactado e right-sized por serviço'
                      : 'Right-sized heap per microservice'}
                </span>
              </div>
            </div>
          </div>

          <div className="diag-steps-row mono">
            <span>01 Eclipse MAT ({isPt ? 'sem leak de app' : 'no app leak'})</span>
            <span>→</span>
            <span>02 Grafana + JFR / -Xloggc</span>
            <span>→</span>
            <span>03 -XX:+PrintFlagsFinal + k6</span>
            <span>→</span>
            <span>04 {isPt ? 'Config parametrizada' : 'Parameterized K8s limits'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   4. KAFKA DLQ FLOODING FIX (payment-barcode-v2) — Interactive Before/After
   ========================================================================== */
function KafkaDlqFlow({ isPt }: { isPt: boolean }) {
  const [state, setState] = useState<'flood' | 'fixed'>('flood');

  return (
    <div className="diagram-shell">
      <div className="diagram-header">
        <span className="diagram-title mono">
          {isPt
            ? 'PAGAMENTO DE BOLETOS (KAFKA) · ANTES VS. DEPOIS DA CORREÇÃO DA DLQ'
            : 'BARCODE PAYMENTS (KAFKA) · BEFORE VS. AFTER DLQ FLOODING FIX'}
        </span>
        <div className="diagram-tabs mono" role="tablist">
          <button
            type="button"
            className={state === 'flood' ? 'active' : ''}
            onClick={() => setState('flood')}
          >
            {isPt ? 'Antes (Flood DLQ)' : 'Before (DLQ Flood)'}
          </button>
          <button
            type="button"
            className={state === 'fixed' ? 'active' : ''}
            onClick={() => setState('fixed')}
          >
            {isPt ? 'Depois (Corrigido)' : 'After (Fixed)'}
          </button>
        </div>
      </div>

      <div className="diagram-canvas">
        <div className="flow-row">
          <div className="flow-node active-node">
            <span className="node-kicker mono">STEP 1 · SYNC</span>
            <strong>{isPt ? 'API Validação' : 'Validation API'}</strong>
            <span className="node-sub mono">payment-barcode-v2</span>
          </div>

          <span className="flow-connector mono">→</span>

          <div className={`flow-node ${state === 'flood' ? 'danger-node' : 'active-node'}`}>
            <span className="node-kicker mono">KAFKA CONSUMER</span>
            <strong>{isPt ? 'Desserialização' : 'Deserialization'}</strong>
            <span className="node-sub mono">
              {state === 'flood'
                ? isPt
                  ? '✕ NPE em offset Z vs -03'
                  : '✕ NPE on Z vs -03 offset'
                : isPt
                  ? '✓ Custom LocalDateTime'
                  : '✓ Custom LocalDateTime'}
            </span>
          </div>

          <span className="flow-connector mono">{state === 'flood' ? '✕' : '→'}</span>

          <div className={`flow-node ${state === 'flood' ? 'dim-node' : 'active-node'}`}>
            <span className="node-kicker mono">CORE BANKING</span>
            <strong>{isPt ? 'Processamento' : 'Core Response'}</strong>
            <span className="node-sub mono">
              {isPt ? 'Campos dinâmicos Object' : 'Dynamic Object fields'}
            </span>
          </div>

          <span className="flow-connector mono">{state === 'flood' ? '·' : '→'}</span>

          <div className={`flow-node ${state === 'flood' ? 'danger-node' : 'success-node'}`}>
            <span className="node-kicker mono">MONGODB</span>
            <strong>{isPt ? 'Persistência' : 'Persistence'}</strong>
            <span className="node-sub mono">
              {state === 'flood'
                ? isPt
                  ? '✕ Erro de Codec em Object'
                  : '✕ Object Codec Exception'
                : isPt
                  ? '✓ Custom CodecProvider'
                  : '✓ Custom CodecProvider'}
            </span>
          </div>
        </div>

        <div className="dlq-callout mono">
          <span className={state === 'flood' ? 'badge-danger' : 'badge-success'}>
            {state === 'flood'
              ? isPt
                ? 'DLQ INUNDADA'
                : 'DLQ FLOODING'
              : isPt
                ? 'DLQ ZERADA'
                : 'DLQ FLOOD STOPPED'}
          </span>
          <span>
            {state === 'flood'
              ? isPt
                ? 'Mensagens válidas de boletos falhavam na desserialização de data ou no codec do MongoDB e caíam em loop na DLQ.'
                : 'Valid payment events failed on timestamp parsing or MongoDB Object codec and piled up in the Dead Letter Queue.'
              : isPt
                ? 'Desserializador customizado (Z/-03) + MongoDB CodecProvider validados via testes automatizados com Embedded MongoDB.'
                : 'Custom timezone deserializer (Z/-03) + MongoDB CodecProvider locked with automated Embedded MongoDB tests.'}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   5. EDGE SECURITY & HTTP 411 INCIDENT — Interactive Incident vs. Fixed
   ========================================================================== */
function EdgeSecurityFlow({ isPt }: { isPt: boolean }) {
  const [state, setState] = useState<'incident' | 'fixed'>('incident');

  return (
    <div className="diagram-shell">
      <div className="diagram-header">
        <span className="diagram-title mono">
          {isPt
            ? 'HARDENING OWASP & INCIDENTE HTTP 411 NA BORDA (AKAMAI + FARO)'
            : 'OWASP HARDENING & EDGE HTTP 411 INCIDENT (AKAMAI + GRAFANA FARO)'}
        </span>
        <div className="diagram-tabs mono" role="tablist">
          <button
            type="button"
            className={state === 'incident' ? 'active' : ''}
            onClick={() => setState('incident')}
          >
            {isPt ? 'Incidente (HTTP 411)' : 'Incident (HTTP 411)'}
          </button>
          <button
            type="button"
            className={state === 'fixed' ? 'active' : ''}
            onClick={() => setState('fixed')}
          >
            {isPt ? 'Corrigido (Argon2id)' : 'Fixed (Argon2id)'}
          </button>
        </div>
      </div>

      <div className="diagram-canvas">
        <div className="flow-row">
          <div className="flow-node active-node">
            <span className="node-kicker mono">BROWSER + GRAFANA FARO</span>
            <strong>{isPt ? 'Reset de Senha' : 'Password Reset'}</strong>
            <span className="node-sub mono">
              {state === 'incident'
                ? isPt
                  ? 'POST/PUT sem body · Faro viu 411'
                  : 'Bodyless POST/PUT · Faro saw 411'
                : isPt
                  ? '✓ Contrato HTTP ajustado'
                  : '✓ HTTP contract fixed'}
            </span>
          </div>

          <span className="flow-connector mono">→</span>

          <div className={`flow-node ${state === 'incident' ? 'danger-node' : 'active-node'}`}>
            <span className="node-kicker mono">AKAMAI WAF / EDGE</span>
            <strong>
              {state === 'incident' ? 'HTTP 411 Length Required' : isPt ? 'Regras WAF / DDoS' : 'WAF / DDoS Pass'}
            </strong>
            <span className="node-sub mono">
              {state === 'incident'
                ? isPt
                  ? '✕ Barrado na borda CDN'
                  : '✕ Dropped at CDN edge'
                : isPt
                  ? '✓ Requisição autorizada'
                  : '✓ Request forwarded'}
            </span>
          </div>

          <span className="flow-connector mono">{state === 'incident' ? '✕' : '→'}</span>

          <div className={`flow-node ${state === 'incident' ? 'dim-node' : 'success-node'}`}>
            <span className="node-kicker mono">BACKEND · SPRING SECURITY</span>
            <strong>
              {state === 'incident'
                ? isPt
                  ? 'Zero Logs de Erro'
                  : 'Zero Backend Logs'
                : isPt
                  ? 'Argon2id + OWASP'
                  : 'Argon2id + OWASP'}
            </strong>
            <span className="node-sub mono">
              {state === 'incident'
                ? isPt
                  ? 'Request nunca chegava aqui'
                  : 'Request never reached API'
                : isPt
                  ? '✓ Hash com salt + anti-enumeração'
                  : '✓ Salted hash + no enumeration'}
            </span>
          </div>
        </div>
      </div>

      <p className={`diagram-caption ${state === 'incident' ? 'caption-danger' : 'caption-ok'}`}>
        {state === 'incident'
          ? isPt
            ? 'Por que o backend estava cego: a Akamai rejeitava requisições POST/PUT sem body antes de chegarem à API. Implantar o Grafana Faro no browser expôs o HTTP 411 em tempo real.'
            : 'Why backend logs were blind: Akamai dropped bodyless POST/PUT calls at the edge before reaching the API. Instrumenting Grafana Faro in the browser surfaced the HTTP 411 immediately.'
          : isPt
            ? 'Fluxo restaurado com senhas migradas de texto puro para hash Argon2id com salt, políticas OWASP, proteção DDoS/WAF na Akamai e observabilidade RUM ativa.'
            : 'Flow restored with legacy plaintext passwords migrated to salted Argon2id hashes, OWASP password policies, Akamai WAF/DDoS protection, and live RUM visibility.'}
      </p>
    </div>
  );
}

/* ==========================================================================
   6. DUAL-WRITE HAZARD VS. TRANSACTIONAL OUTBOX + DEBEZIUM CDC
   ========================================================================== */
function OutboxCdcFlow({ isPt }: { isPt: boolean }) {
  const [pattern, setPattern] = useState<'outbox' | 'dual'>('outbox');

  return (
    <div className="diagram-shell">
      <div className="diagram-header">
        <span className="diagram-title mono">
          {isPt
            ? 'DUAL-WRITE (RISCO) VS. TRANSACTIONAL OUTBOX + DEBEZIUM CDC'
            : 'DUAL-WRITE HAZARD VS. TRANSACTIONAL OUTBOX + DEBEZIUM CDC'}
        </span>
        <div className="diagram-tabs mono" role="tablist">
          <button
            type="button"
            className={pattern === 'outbox' ? 'active' : ''}
            onClick={() => setPattern('outbox')}
          >
            Outbox + CDC (Safe)
          </button>
          <button
            type="button"
            className={pattern === 'dual' ? 'active' : ''}
            onClick={() => setPattern('dual')}
          >
            Dual-Write (Risk)
          </button>
        </div>
      </div>

      <div className="diagram-canvas">
        {pattern === 'outbox' ? (
          <div className="flow-row">
            <div className="flow-node active-node">
              <span className="node-kicker mono">GO SERVICE</span>
              <strong>{isPt ? '1 Transação ACID' : '1 ACID Transaction'}</strong>
              <span className="node-sub mono">Entity + Outbox Row</span>
            </div>
            <span className="flow-connector mono">→</span>
            <div className="flow-node active-node">
              <span className="node-kicker mono">POSTGRESQL</span>
              <strong>WAL Log</strong>
              <span className="node-sub mono">{isPt ? 'Commit atômico' : 'Atomic commit'}</span>
            </div>
            <span className="flow-connector mono">→</span>
            <div className="flow-node active-node">
              <span className="node-kicker mono">DEBEZIUM CDC</span>
              <strong>Log Tailer</strong>
              <span className="node-sub mono">{isPt ? 'Captura assíncrona' : 'Async WAL capture'}</span>
            </div>
            <span className="flow-connector mono">→</span>
            <div className="flow-node success-node">
              <span className="node-kicker mono">EVENT STREAM</span>
              <strong>{isPt ? 'Entrega Garantida' : 'Guaranteed Event'}</strong>
              <span className="node-sub mono">✓ Zero Dual-Write</span>
            </div>
          </div>
        ) : (
          <div className="flow-row">
            <div className="flow-node active-node">
              <span className="node-kicker mono">SERVICE</span>
              <strong>{isPt ? '2 Escritas Separadas' : '2 Separate Writes'}</strong>
              <span className="node-sub mono">DB + Broker</span>
            </div>
            <span className="flow-connector mono">→</span>
            <div className="flow-node active-node">
              <span className="node-kicker mono">STEP 1 · DB</span>
              <strong>Commit OK</strong>
              <span className="node-sub mono">{isPt ? 'Estado salvo' : 'State persisted'}</span>
            </div>
            <span className="flow-connector mono">→</span>
            <div className="flow-node danger-node">
              <span className="node-kicker mono">STEP 2 · BROKER</span>
              <strong>{isPt ? 'Falha de Rede' : 'Network Failure'}</strong>
              <span className="node-sub mono">
                {isPt ? '✕ Evento perdido / Inconsistência' : '✕ Lost event / Inconsistent state'}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
