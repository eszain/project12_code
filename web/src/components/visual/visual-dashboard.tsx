"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import {
  Bell,
  BellOff,
  Database,
  FileText,
  FileUp,
  Play,
  RotateCcw,
  Upload,
  SlidersHorizontal,
  Send,
} from "lucide-react";
import { CadsMark } from "@/components/home/logo";
import { ease } from "@/components/home/motion-tokens";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/animate-ui/components/radix/sidebar";

import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/components/animate-ui/components/radix/tabs";

import { NotificationsSheet } from "@/components/visual/notifications-sheet";
import { OutboxSheet } from "@/components/visual/outbox-sheet";
import { useOutbox } from "@/components/visual/use-outbox";
import { RuleEditor } from "@/components/visual/rule-editor";
import { MuteSnoozeSheet } from "@/components/visual/mute-snooze-sheet";
import { EventSummaryCard } from "@/components/event-summary-card";
import { CdmHistory } from "@/components/cdm-history";
import { ExplanationCard } from "@/components/explanation-card";
import { CalculationDetails } from "@/components/calculation-details";
import { CalculationsMathView } from "@/components/visual/calculations-math-view";
import { ConjunctionPlayer } from "@/components/visual/conjunction-player";
import { ConjunctionGlobe } from "@/components/visual/conjunction-globe";
import { ManeuverOptions } from "@/components/maneuver-options";
import { ImportReportSheet } from "@/components/import-report-sheet";
import { OriginalCdm } from "@/components/original-cdm";
import { useCadsSession } from "@/components/use-cads-session";
import { hoursBetween } from "@/lib/cads/time";
import { UserSwitcher } from "@/components/visual/user-switcher";
import { MOCK_USERS, visibleEvents } from "@/lib/cads/subscriptions";

import {
  countUnacknowledgedAlerts,
} from "@/lib/cads/notification-acknowledgement";

import {
  latestRevision,
  severityOf,
  isNotificationPaused,
  type CdmEvent,
  type Severity,
} from "@/lib/cads/store";

const severityLabel: Record<Severity, string> = {
  ACTION: "Action",
  WATCH: "Watch",
  LOW: "Low",
  ZERO: "Clear",
  UNKNOWN: "Unknown",
};

function eventTitle(event: CdmEvent) {
  const cdm = latestRevision(event).cdm;

  return `${cdm.sat1.name ?? cdm.sat1.designator} / ${cdm.sat2.name ?? cdm.sat2.designator}`;
}

function formatTca(hours: number) {
  if (!Number.isFinite(hours)) {
    return "TCA unavailable";
  }

  return hours >= 0
    ? `in ${hours.toFixed(1)} h`
    : `${(-hours).toFixed(1)} h ago`;
}

function EventRow({
  event,
  selected,
  analysis,
  now,
  alertCount,
  paused,
  onSelect,
}: {
  event: CdmEvent;
  selected: boolean;
  analysis?: { severity: Severity };
  now: number;
  alertCount: number;
  paused: boolean;
  onSelect: () => void;
}) {
  const cdm = latestRevision(event).cdm;
  const severity = analysis?.severity ?? severityOf(cdm.pc);
  const title = eventTitle(event);
  const tca = formatTca(hoursBetween(now, cdm.tca));

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        type="button"
        isActive={selected}
        onClick={onSelect}
        tooltip={title}
        aria-label={`Select ${title}. Severity ${severityLabel[severity]}. Closest approach ${tca}.`}
        className="!h-9 !w-full !rounded-lg !px-2 data-[active=true]:!bg-accent data-[active=true]:!text-foreground"
      >
        <div className="grid w-full min-w-0 grid-cols-[8px_minmax(0,1fr)_16px_48px] items-center gap-x-2">
          <span
            className={`cads-severity-dot cads-severity-${severity.toLowerCase()}`}
            aria-hidden="true"
          />

          <span
            className="min-w-0 truncate text-left text-xs text-foreground"
            title={title}
          >
            {title}
          </span>

          <span className="flex items-center justify-center">
            {paused ? (
              <BellOff
                className="size-3.5 text-muted-foreground"
                aria-label="Notifications paused"
              />
            ) : alertCount > 0 ? (
              <Bell
                className="size-3.5 text-amber-400"
                aria-label={`${alertCount} alerts fired`}
                data-testid={`event-alert-${event.id}`}
              />
            ) : null}
          </span>

          <span className="whitespace-nowrap text-right font-mono text-[10px] tabular-nums text-muted-foreground">
            {tca}
          </span>
        </div>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

export function VisualDashboard({
  stepDelayMs = 900,
}: {
  stepDelayMs?: number;
} = {}) {
  const session = useCadsSession({ stepDelayMs });

  const {
    snap,
    status,
    importReport,
    busy,
    now,
    analysis,
  } = session;

  const [selected, setSelected] = useState<number | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState("admin");

  const [view, setView] = useState<"operator" | "specialist" | "calculations">(
    "operator"
  );

  const [reportOpen, setReportOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [pauseOpen, setPauseOpen] = useState(false);
  const [outboxOpen, setOutboxOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const detailsHeading = useRef<HTMLHeadingElement>(null);
  const detailsScroll = useRef<HTMLDivElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const selectedUser =
  MOCK_USERS.find((user) => user.id === selectedUserId) ??
  MOCK_USERS[0];

const subscribedEvents = useMemo(
  () => visibleEvents(snap.events, selectedUser),
  [snap.events, selectedUser]
);
const visibleEventIds = useMemo(
  () => new Set(subscribedEvents.map((item) => item.id)),
  [subscribedEvents]
);

const event = subscribedEvents.find(
  (item) => item.id === selected
);

function handleUserChange(userId: string) {
  const nextUser = MOCK_USERS.find(
    (user) => user.id === userId
  );

  if (!nextUser) return;

  const nextVisibleEvents = visibleEvents(
    snap.events,
    nextUser
  );

  setSelectedUserId(userId);

  if (!nextVisibleEvents.some((item) => item.id === selected)) {
    setSelected(null);
    setDetailsOpen(false);
  }
}

  const isPaused = (eventId: number) =>
    isNotificationPaused(
      snap.notificationPauses?.[eventId],
      now
    );

  const pausedEventIds = useMemo(
    () =>
      new Set(
        Object.values(snap.notificationPauses ?? {})
          .filter((pause) =>
            isNotificationPaused(pause, now)
          )
          .map((pause) => pause.eventId)
      ),
    [snap.notificationPauses, now]
  );

  const outbox = useOutbox(
    snap.alerts,
    pausedEventIds,
    session.hydrated
  );

  const visibleOutboxEntries = outbox.entries.filter(
  (entry) => visibleEventIds.has(entry.eventId)
);

  const activeAlerts = snap.alerts.filter(
  (alert) =>
    visibleEventIds.has(alert.eventId) &&
    !alert.superseded &&
    !isPaused(alert.eventId)
);
  const unacknowledgedCount =
    countUnacknowledgedAlerts(activeAlerts);

  const current = event
    ? latestRevision(event).cdm
    : null;

  useEffect(() => {
    if (event) {
      detailsHeading.current?.focus();
    }
  }, [event]);

  useEffect(() => {
    if (view === "specialist") {
      detailsScroll.current?.scrollTo?.({
        top: 0,
      });
    }
  }, [view, event]);

  const selectEvent = (id: number) => {
    setSelected(id);
    setDetailsOpen(true);
    setView("operator");
  };

  const openSpecialist = () => {
    setView("specialist");
  };

  const reset = () => {
    void session.reset(() => {
      outbox.clear();

      setSelected(null);
      setDetailsOpen(false);
      setReportOpen(false);
      setRulesOpen(false);
      setPauseOpen(false);
      setOutboxOpen(false);
      setNotificationsOpen(false);
      setView("operator");
    });
  };

  return (
    <SidebarProvider
      className="cads-app"
      style={
        {
          "--sidebar-width": "20rem",
        } as React.CSSProperties
      }
    >
      <Sidebar
        side="left"
        collapsible="icon"
        aria-label="Data and events"
      >
        <SidebarContent className="p-3">
          <div className="flex items-center justify-between border-b border-border/70 px-2 pt-0.5 pb-3 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
            <Link href="/" aria-label="CADS overview" className="flex items-center gap-2 text-sm font-medium tracking-tight !text-foreground">
              <CadsMark className="size-4 shrink-0" />
              <span className="group-data-[collapsible=icon]:hidden">CADS</span>
            </Link>
            <span className="rounded-md border border-border bg-accent/60 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground group-data-[collapsible=icon]:hidden">
              v0.4
            </span>
          </div>

          <UserSwitcher
            selectedUserId={selectedUserId}
            onUserChange={handleUserChange}
          />

  <SidebarGroup>
            <div className="flex items-center justify-between gap-2">
              <SidebarGroupLabel>
                Data actions
              </SidebarGroupLabel>

              <button
                type="button"
                className="relative rounded-md p-2 hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2"
                aria-label={`Open notifications (${unacknowledgedCount})`}
                onClick={() => setNotificationsOpen(true)}
              >
                <Bell className="size-4" />

                {unacknowledgedCount > 0 && (
                  <span
                    className="absolute -right-1 -top-1 rounded-full bg-amber-600 px-1 text-[10px] text-white"
                    aria-hidden="true"
                  >
                    {unacknowledgedCount}
                  </span>
                )}
              </button>
            </div>

            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    type="button"
                    onClick={() =>
                      session.loadData(() => {
                        setSelected(null);
                        setDetailsOpen(false);
                      })
                    }
                    disabled={busy}
                    tooltip="Load sample data"
                  >
                    <Database />
                    <span>Load sample data</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>

                <SidebarMenuItem>
                  <SidebarMenuButton
                    type="button"
                    onClick={session.runAnalysis}
                    disabled={busy}
                    tooltip="Run risk analysis"
                  >
                    <Play />
                    <span>Run risk analysis</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>

                <SidebarMenuItem>
                  <SidebarMenuButton
                    type="button"
                    onClick={() => fileInput.current?.click()}
                    disabled={busy}
                    tooltip="Load my CDM files"
                  >
                    <Upload />
                    <span>Load my CDM files</span>
                  </SidebarMenuButton>

                  <input
                    ref={fileInput}
                    className="sr-only"
                    type="file"
                    multiple
                    accept=".json,.kvn,.txt"
                    aria-label="Choose CDM files (JSON or KVN)"
                    onChange={(e) => {
                      void session.loadFiles(e.target.files);
                      e.target.value = "";
                    }}
                  />
                </SidebarMenuItem>

                <SidebarMenuItem>
                  <SidebarMenuButton
                    type="button"
                    onClick={session.addTestEvents}
                    disabled={busy}
                    tooltip="Add 60 test events"
                  >
                    <FileUp />
                    <span>Add test events</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>

                <SidebarMenuItem>
                  <SidebarMenuButton
                    type="button"
                    onClick={() => void session.loadEsaSample()}
                    disabled={busy}
                    tooltip="Load ESA sample"
                  >
                    <FileText />
                    <span>Load ESA sample</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>

                <SidebarMenuItem>
                  <SidebarMenuButton
                    type="button"
                    onClick={() => setRulesOpen(true)}
                    tooltip="Manage alert rules"
                  >
                    <SlidersHorizontal />
                    <span>Manage alert rules</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>

                <SidebarMenuItem>
                  <SidebarMenuButton
                    type="button"
                    onClick={() => setOutboxOpen(true)}
                    tooltip="Outbox & Delivery"
                  >
                    <Send />
                    <span>
                     Outbox &amp; Delivery ({visibleOutboxEntries.length})
                    </span>
                  </SidebarMenuButton>
                </SidebarMenuItem>

                <SidebarMenuItem>
                  <SidebarMenuButton
                    type="button"
                    onClick={reset}
                    disabled={busy}
                    tooltip="Reset session"
                  >
                    <RotateCcw />
                    <span>Reset</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>

                <SidebarMenuItem>
                  <SidebarMenuButton
                    type="button"
                    onClick={() => setReportOpen(true)}
                    disabled={!importReport}
                    tooltip="View import report"
                  >
                    <FileText />
                    <span>View import report</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>

            <p
              className="cads-sidebar-status"
              role={
                status.startsWith("Error:")
                  ? "alert"
                  : "status"
              }
            >
              {status}
            </p>
          </SidebarGroup>

          <SidebarGroup className="mt-3 rounded-xl border border-border bg-background/70 !p-3">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                Conjunction events
              </span>

              <span className="rounded-md bg-accent px-1.5 py-0.5 font-mono text-[11px] text-foreground">
                {subscribedEvents.length}
              </span>
            </div>

            <SidebarGroupContent>
              {busy && subscribedEvents.length === 0 ? (
                <p
                  className="cads-sidebar-state"
                  role="status"
                >
                  Loading events…
                </p>
              ) : subscribedEvents.length === 0 ? (
                <p className="cads-sidebar-state">
                  {snap.events.length === 0
  ? "No events loaded."
  : "No events for this user's subscriptions."}
                </p>
              ) : (
                <SidebarMenu className="gap-2">
                  {subscribedEvents.map((item) => (
                    <EventRow
                      key={item.id}
                      event={item}
                      selected={item.id === selected}
                      analysis={analysis?.[item.id]}
                      now={now}
                      alertCount={
                        snap.alerts.filter(
                          (alert) =>
                            alert.eventId === item.id &&
                            !alert.superseded &&
                            !isPaused(item.id)
                        ).length
                      }
                      paused={isPaused(item.id)}
                      onSelect={() => selectEvent(item.id)}
                    />
                  ))}
                </SidebarMenu>
              )}
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarRail />
      </Sidebar>

      <SidebarInset className="cads-inset">
        <div className="cads-left-sidebar-trigger">
          <SidebarTrigger
            aria-label="Toggle data and events sidebar"
            title="Toggle data and events sidebar"
          />
        </div>
        <SidebarProvider
          className="cads-inner"
          open={detailsOpen}
          onOpenChange={setDetailsOpen}
          style={
            {
              "--sidebar-width": "30rem",
            } as React.CSSProperties
          }
        >
          <main
            className="cads-centre p-6"
            aria-label="Conjunction player"
          >
            <div className="cads-centre-header mb-4 flex items-center justify-between gap-3">
              <h1 className="text-xl font-semibold">
                Conjunction player
              </h1>

              <SidebarTrigger
                aria-label="Toggle event details"
              />
            </div>

            {!event || !current ? (
              <div className="cads-player-empty rounded-2xl bg-accent/60 p-1">
                <div className="flex min-h-[55vh] w-full flex-col items-center justify-center rounded-xl border border-dashed border-border bg-background bg-[radial-gradient(var(--color-border)_1px,transparent_1px)] [background-size:18px_18px] px-6 py-12 text-center">
                  <CadsMark className="mb-4 size-10 text-muted-foreground/70" />
                  <p className="text-base font-medium text-foreground">Select a conjunction event to inspect its pass.</p>
                  <p className="mt-2 max-w-md text-sm text-muted-foreground">The centre will show collision probability history, miss-distance history, the 2D conjunction replay, and a 3D conjunction visualization.</p>
                </div>
              </div>
            ) : (
              <motion.div
                key={event.id}
                data-testid="selected-player"
                initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.35, ease: ease.out }}
                className="cads-centre-stack"
              >
                <CdmHistory event={event} chartsOnly />
                <ConjunctionPlayer key={`${event.id}-${current.messageKey}`} event={event} />
                <ConjunctionGlobe key={`globe-${event.id}-${current.messageKey}`} event={event} />
              </motion.div>
            )}
          </main>

          <Sidebar
            side="right"
            collapsible="offcanvas"
            aria-label="Event details"
          >
            <SidebarContent className="cads-details-content">
              <div className="cads-details-header">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                    Selected event
                  </p>

                  <h2
                    ref={detailsHeading}
                    tabIndex={-1}
                    className="text-lg font-medium tracking-tight outline-none"
                  >
                    {event
                      ? eventTitle(event)
                      : "Event details"}
                  </h2>
                </div>

                <SidebarTrigger
                  aria-label="Close event details"
                />
              </div>

              {event && (
                <button
                  type="button"
                  onClick={() => setPauseOpen(true)}
                  className="mx-4 flex items-center gap-2 rounded-lg border border-border bg-accent/50 px-3 py-2 text-sm text-foreground transition-colors hover:bg-accent"
                  aria-label="Manage event notifications"
                >
                  <BellOff className="size-4" />
                  {isPaused(event.id)
                    ? "Notifications paused — manage"
                    : "Mute / Snooze notifications"}
                </button>
              )}

              {!event || !current ? (
                <p className="cads-sidebar-state">
                  Choose an event to view its details.
                </p>
              ) : (
                <div
                  ref={detailsScroll}
                  className="cads-details-scroll"
                  data-testid="details-scroll"
                >
                  <Tabs value={view} onValueChange={(value) => setView(value as typeof view)} className="view-tabs">
                    <TabsList aria-label="Event detail view" className="w-full">
                      <TabsTrigger value="operator" aria-pressed={view === "operator"}>Operator</TabsTrigger>
                      <TabsTrigger value="specialist" aria-pressed={view === "specialist"}>Specialist</TabsTrigger>
                      <TabsTrigger value="calculations" aria-pressed={view === "calculations"}>Calculations</TabsTrigger>
                    </TabsList>
                  </Tabs>

                  <EventSummaryCard
                    event={event}
                    analysis={analysis?.[event.id]}
                    now={now}
                    selected
                    onSelect={() => selectEvent(event.id)}
                    onOpenDetails={openSpecialist}
                    view={view === "operator" ? "operator" : "specialist"}
                    cautiousLanguage
                  />

                  {view === "specialist" && (
                    <>
                      <CdmHistory event={event} />

                      <ManeuverOptions cdm={current} />

                      <ExplanationCard
                        event={event}
                        analysis={analysis?.[event.id]}
                        now={now}
                        cautiousLanguage
                      />

                      <CalculationDetails
                        event={event}
                        cautiousLanguage
                      />

                      <OriginalCdm raw={current.raw} />
                    </>
                  )}

                  {view === "calculations" && (
                    <CalculationsMathView event={event} />
                  )}
                </div>
              )}
            </SidebarContent>

            <SidebarRail />
          </Sidebar>
        </SidebarProvider>
      </SidebarInset>

      <NotificationsSheet
        alerts={activeAlerts}
        events={subscribedEvents}
        open={notificationsOpen}
        onOpenChange={setNotificationsOpen}
        onSelect={selectEvent}
        onAcknowledge={session.acknowledgeNotification}
      />

      {event && (
        <MuteSnoozeSheet
          open={pauseOpen}
          onOpenChange={setPauseOpen}
          eventId={event.id}
          eventName={eventTitle(event)}
          currentPause={
            isPaused(event.id)
              ? snap.notificationPauses?.[event.id] ?? null
              : null
          }
          history={(snap.notificationPauseHistory ?? []).filter(
            (entry) => entry.eventId === event.id
          )}
          onPause={session.pauseNotifications}
          onResume={session.resumeNotifications}
        />
      )}

      <OutboxSheet
        open={outboxOpen}
        onOpenChange={setOutboxOpen}
        entries={visibleOutboxEntries}
        deliver={outbox.deliver}
        retry={outbox.retry}
        simulateFailure={outbox.simulateFailure}
        setSimulateFailure={outbox.setSimulateFailure}
      />

      <RuleEditor
        open={rulesOpen}
        onOpenChange={setRulesOpen}
        rules={snap.rules}
        history={snap.ruleChanges ?? []}
        onCreate={session.createRule}
        onUpdate={session.updateRule}
        onDelete={session.deleteRule}
      />

      <ImportReportSheet
        report={importReport}
        open={reportOpen}
        onOpenChange={setReportOpen}
      />
    </SidebarProvider>
  );
}