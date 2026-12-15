import React, { useState, useEffect } from 'react';
import {
  InspectionReport,
  Property,
  CleanerInfo,
  RoomChecklist,
  InventoryItem,
  LinenItem,
  DamageReport,
} from './types';
import {
  INITIAL_PROPERTIES,
  DEFAULT_ROOM_TEMPLATES,
  DEFAULT_INVENTORY_ITEMS,
  DEFAULT_LINEN_ITEMS,
} from './data/defaultTemplates';
import {
  LOCAL_STORAGE_KEY_CURRENT,
  LOCAL_STORAGE_KEY_HISTORY,
  LOCAL_STORAGE_KEY_PROPERTIES,
} from './utils/helpers';

import { HeaderNavbar, AppTab } from './components/HeaderNavbar';
import { IdentificationHeader } from './components/IdentificationHeader';
import { RoomChecklistSection } from './components/RoomChecklistSection';
import { InventorySection } from './components/InventorySection';
import { LinenSection } from './components/LinenSection';
import { DamageSection } from './components/DamageSection';
import { DigitalSignaturePad } from './components/DigitalSignaturePad';
import { PhotoGalleryModal } from './components/PhotoGalleryModal';
import { SummaryAndExportModal } from './components/SummaryAndExportModal';
import { HistorySection } from './components/HistorySection';
import { PropertyManagerModal } from './components/PropertyManagerModal';
import { InstructionsSection, JumpTarget } from './components/InstructionsSection';

import {
  subscribeToProperties,
  subscribeToReports,
  saveReportCloud,
  deleteReportCloud,
} from './lib/firebase';

import {
  CheckCircle2,
  Circle,
  BookOpen,
  ShieldCheck,
  FileCheck,
  Wind,
  Sparkles,
} from 'lucide-react';

export default function App() {
  // Navigation & Tabs
  const [activeTab, setActiveTab] = useState<AppTab>('active_checklist');
  const [activeRoomIndex, setActiveRoomIndex] = useState<number>(0);

  // Stage 1 Pre-cleaning quick checks
  const [preCleanChecks, setPreCleanChecks] = useState({
    ventilation: false,
    quickInspection: false,
    generalCollection: false,
  });

  // Properties State
  const [properties, setProperties] = useState<Property[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY_PROPERTIES);
      return saved ? JSON.parse(saved) : INITIAL_PROPERTIES;
    } catch {
      return INITIAL_PROPERTIES;
    }
  });

  const [selectedPropertyId, setSelectedPropertyId] = useState<string>(() => {
    return properties[0]?.id || 'prop-1';
  });

  // Today's Date & Time defaults
  const todayIso = new Date().toISOString().split('T')[0];
  const nowTime = new Date().toTimeString().slice(0, 5);

  const [inspectionDate, setInspectionDate] = useState<string>(todayIso);
  const [startTime, setStartTime] = useState<string>(nowTime);

  // Responsible Cleaner Info
  const [cleanerInfo, setCleanerInfo] = useState<CleanerInfo>({
    name: '',
    phone: '',
  });

  // Rooms Checklist State
  const [rooms, setRooms] = useState<RoomChecklist[]>(() => {
    return DEFAULT_ROOM_TEMPLATES.map((tmpl) => ({
      ...tmpl,
      photos: [],
      items: tmpl.items.map((item) => ({ ...item })),
      completed: false,
    }));
  });

  // Inventory State
  const [inventory, setInventory] = useState<InventoryItem[]>(() =>
    DEFAULT_INVENTORY_ITEMS.map((item) => ({ ...item }))
  );

  // Linen State
  const [linen, setLinen] = useState<LinenItem[]>(() =>
    DEFAULT_LINEN_ITEMS.map((item) => ({ ...item }))
  );

  // Damage Reports State
  const [damageReports, setDamageReports] = useState<DamageReport[]>([]);

  // Signature State
  const [signatureDataUrl, setSignatureDataUrl] = useState<string | undefined>();

  // Reports History State
  const [reportsHistory, setReportsHistory] = useState<InspectionReport[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY_HISTORY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Modals
  const [photoModalRoomIndex, setPhotoModalRoomIndex] = useState<number | null>(null);
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [showPropertyManagerModal, setShowPropertyManagerModal] = useState(false);
  const [viewingHistoryReport, setViewingHistoryReport] = useState<InspectionReport | null>(null);

  // Real-time Cloud Firestore synchronization across devices
  useEffect(() => {
    const unsubProps = subscribeToProperties((cloudProps) => {
      if (cloudProps && cloudProps.length > 0) {
        setProperties(cloudProps);
        setSelectedPropertyId((currentId) => {
          if (!cloudProps.some((p) => p.id === currentId)) {
            return cloudProps[0].id;
          }
          return currentId;
        });
      }
    });

    const unsubReports = subscribeToReports((cloudReports) => {
      setReportsHistory(cloudReports);
    });

    return () => {
      unsubProps();
      unsubReports();
    };
  }, []);

  // Sync properties to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY_PROPERTIES, JSON.stringify(properties));
    } catch (e) {
      console.error(e);
    }
  }, [properties]);

  // Sync reportsHistory to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY_HISTORY, JSON.stringify(reportsHistory));
    } catch (e) {
      console.error(e);
    }
  }, [reportsHistory]);

  const activeProp = properties.find((p) => p.id === selectedPropertyId) || properties[0];

  // Helper to start new clean
  const handleStartNewChecklist = () => {
    if (confirm('Deseja iniciar um novo checklist de limpeza? Os dados atuais não salvos serão redefinidos.')) {
      setRooms(
        DEFAULT_ROOM_TEMPLATES.map((tmpl) => ({
          ...tmpl,
          photos: [],
          items: tmpl.items.map((item) => ({ ...item })),
          completed: false,
        }))
      );
      setInventory(DEFAULT_INVENTORY_ITEMS.map((item) => ({ ...item })));
      setLinen(DEFAULT_LINEN_ITEMS.map((item) => ({ ...item })));
      setDamageReports([]);
      setSignatureDataUrl(undefined);
      setPreCleanChecks({
        ventilation: false,
        quickInspection: false,
        generalCollection: false,
      });
      setActiveRoomIndex(0);
      setStartTime(new Date().toTimeString().slice(0, 5));
      setActiveTab('active_checklist');
    }
  };

  const scrollToSectionId = (elementId: string) => {
    window.setTimeout(() => {
      document.getElementById(elementId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleJumpToChecklist = (target?: JumpTarget) => {
    setActiveTab('active_checklist');
    if (!target) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (target.type === 'room') {
      const idx = rooms.findIndex((r) => r.id === target.roomId);
      if (idx >= 0) {
        setActiveRoomIndex(idx);
      }
      scrollToSectionId('section-rooms');
      return;
    }

    scrollToSectionId(`section-${target.sectionId}`);
  };

  // Quick add damage from room item click
  const handleAddDamageQuick = (roomName: string, itemDescription: string) => {
    const newDamage: DamageReport = {
      id: `damage-quick-${Date.now()}`,
      itemOrArea: itemDescription,
      roomName,
      severity: 'media',
      description: `Identificado durante a vistoria de ${roomName}. Requer atenção do proprietário.`,
      photos: [],
      requiresImmediateNotice: true,
    };
    setDamageReports((prev) => [newDamage, ...prev]);
  };

  // Photos management for rooms
  const handleAddPhotoToRoom = (roomIdx: number, photoUrl: string) => {
    setRooms((prev) => {
      const next = [...prev];
      const room = { ...next[roomIdx] };
      room.photos = [...room.photos, photoUrl];
      next[roomIdx] = room;
      return next;
    });
  };

  const handleRemovePhotoFromRoom = (roomIdx: number, photoIdx: number) => {
    setRooms((prev) => {
      const next = [...prev];
      const room = { ...next[roomIdx] };
      room.photos = room.photos.filter((_, i) => i !== photoIdx);
      next[roomIdx] = room;
      return next;
    });
  };

  // Current report assembly
  const currentReport: InspectionReport = {
    id: `rep-${Date.now()}`,
    propertyId: activeProp?.id || 'prop-1',
    propertyName: activeProp?.name || 'Imóvel sem nome',
    propertyAddress: activeProp?.address || 'Endereço não informado',
    wifiName: activeProp?.wifiName,
    wifiPass: activeProp?.wifiPass,
    inspectionDate,
    startTime,
    cleanerName: cleanerInfo.name,
    cleanerPhone: cleanerInfo.phone,
    rooms,
    inventory,
    linen,
    damageReports,
    generalPhotos: [],
    signatureDataUrl,
    signatureTimestamp: signatureDataUrl ? new Date().toISOString() : undefined,
    status: 'em_andamento',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  // Calculate overall progress percentage
  const totalChecklistItems = rooms.reduce((acc, r) => acc + r.items.length, 0);
  const okChecklistItems = rooms.reduce(
    (acc, r) => acc + r.items.filter((i) => i.status === 'ok' || i.status === 'na').length,
    0
  );
  const completionPercentage =
    totalChecklistItems > 0 ? Math.round((okChecklistItems / totalChecklistItems) * 100) : 0;

  // Finalize report handler
  const handleFinalizeReport = async (sentToOwner: boolean) => {
    const finalReport: InspectionReport = {
      ...currentReport,
      status: sentToOwner ? 'enviado_proprietario' : 'concluido',
      endTime: new Date().toTimeString().slice(0, 5),
    };

    try {
      await saveReportCloud(finalReport);
      setReportsHistory((prev) => [finalReport, ...prev]);
      setShowSummaryModal(false);
      alert('Relatório de limpeza finalizado e salvo em nuvem com sucesso!');
      setActiveTab('history');
    } catch (err) {
      console.error('Erro ao salvar relatório na nuvem:', err);
      alert('Ocorreu um erro ao salvar o relatório na nuvem, mas ele foi salvo localmente.');
      setReportsHistory((prev) => [finalReport, ...prev]);
      setShowSummaryModal(false);
      setActiveTab('history');
    }
  };

  const handleDeleteHistoryReport = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir este relatório de todos os dispositivos?')) {
      try {
        await deleteReportCloud(id);
        setReportsHistory((prev) => prev.filter((r) => r.id !== id));
      } catch (err) {
        console.error('Erro ao deletar relatório na nuvem:', err);
        setReportsHistory((prev) => prev.filter((r) => r.id !== id));
      }
    }
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-slate-100/70 text-slate-900 font-sans antialiased selection:bg-emerald-500 selection:text-white">
      {/* Top Navbar */}
      <HeaderNavbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onNewChecklistClick={handleStartNewChecklist}
        activePropertyName={activeProp?.name}
        isReportInProgress={true}
        completionPercentage={completionPercentage}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 pb-28 sm:pb-8">
        {activeTab === 'active_checklist' && (
          <div className="space-y-5">
            {/* Header Identification */}
            <IdentificationHeader
              properties={properties}
              selectedPropertyId={selectedPropertyId}
              onSelectProperty={setSelectedPropertyId}
              inspectionDate={inspectionDate}
              setInspectionDate={setInspectionDate}
              startTime={startTime}
              setStartTime={setStartTime}
              cleanerInfo={cleanerInfo}
              setCleanerInfo={setCleanerInfo}
              onOpenPropertyManager={() => setShowPropertyManagerModal(true)}
            />

            {/* 5-Step Operational Order Quick Bar */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="text-sm font-bold text-slate-900">
                    Ordem de Execução HostClean (5 Etapas)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Toque em uma etapa para ir direto à seção ou abra o guia completo de instruções.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab('instructions')}
                  className="shrink-0 min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <BookOpen className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Ver Instruções</span>
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                <button
                  type="button"
                  onClick={() => handleJumpToChecklist({ type: 'section', sectionId: 'pre-cleaning' })}
                  className="min-h-[44px] px-2.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/90 text-left transition-colors min-w-0"
                >
                  <span className="text-[10px] font-bold text-emerald-700 block tabular-nums">Etapa 1</span>
                  <span className="text-xs font-semibold text-slate-800 block truncate">Pré-limpeza</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleJumpToChecklist({ type: 'room', roomId: 'room-cozinha' })}
                  className="min-h-[44px] px-2.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/90 text-left transition-colors min-w-0"
                >
                  <span className="text-[10px] font-bold text-emerald-700 block tabular-nums">Etapa 2</span>
                  <span className="text-xs font-semibold text-slate-800 block truncate">Áreas Molhadas</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleJumpToChecklist({ type: 'room', roomId: 'room-quartos' })}
                  className="min-h-[44px] px-2.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/90 text-left transition-colors min-w-0"
                >
                  <span className="text-[10px] font-bold text-emerald-700 block tabular-nums">Etapa 3</span>
                  <span className="text-xs font-semibold text-slate-800 block truncate">Áreas Secas</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleJumpToChecklist({ type: 'room', roomId: 'room-varanda' })}
                  className="min-h-[44px] px-2.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/90 text-left transition-colors min-w-0"
                >
                  <span className="text-[10px] font-bold text-emerald-700 block tabular-nums">Etapa 4</span>
                  <span className="text-xs font-semibold text-slate-800 block truncate">Externa e Lav.</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleJumpToChecklist({ type: 'section', sectionId: 'finalize' })}
                  className="col-span-2 sm:col-span-1 min-h-[44px] px-2.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-left transition-colors min-w-0"
                >
                  <span className="text-[10px] font-bold text-emerald-700 block tabular-nums">Etapa 5</span>
                  <span className="text-xs font-semibold text-emerald-950 block truncate">Finalização</span>
                </button>
              </div>
            </div>

            {/* Stage 1: Opening, Quick Inspection & Collection (Pre-cleaning) */}
            <div
              id="section-pre-cleaning"
              className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-4 sm:p-6 scroll-mt-16"
            >
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="p-2.5 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-100 shrink-0">
                    <Wind className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-emerald-700">Etapa 1 · Pré-limpeza</p>
                    <h2 className="text-base sm:text-lg font-bold text-slate-800 leading-snug">
                      Abertura, Inspeção e Retirada
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Antes de aplicar qualquer produto, prepare o imóvel e registre avarias, estoque e enxoval recolhido abaixo.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-4">
                <button
                  type="button"
                  onClick={() =>
                    setPreCleanChecks((prev) => ({ ...prev, ventilation: !prev.ventilation }))
                  }
                  className={`min-h-[56px] p-3 rounded-xl border text-left flex items-start gap-2.5 transition-all ${
                    preCleanChecks.ventilation
                      ? 'bg-emerald-50/70 border-emerald-300'
                      : 'bg-slate-50/70 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {preCleanChecks.ventilation ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-300 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900">1. Ventilação</p>
                    <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                      Abrir todas as janelas e portas de varanda para arejar o imóvel.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setPreCleanChecks((prev) => ({ ...prev, quickInspection: !prev.quickInspection }))
                  }
                  className={`min-h-[56px] p-3 rounded-xl border text-left flex items-start gap-2.5 transition-all ${
                    preCleanChecks.quickInspection
                      ? 'bg-emerald-50/70 border-emerald-300'
                      : 'bg-slate-50/70 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {preCleanChecks.quickInspection ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-300 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900">2. Inspeção Rápida</p>
                    <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                      Conferir avarias deixadas pelo hóspede anterior e suprimentos faltantes.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setPreCleanChecks((prev) => ({
                      ...prev,
                      generalCollection: !prev.generalCollection,
                    }))
                  }
                  className={`min-h-[56px] p-3 rounded-xl border text-left flex items-start gap-2.5 transition-all ${
                    preCleanChecks.generalCollection
                      ? 'bg-emerald-50/70 border-emerald-300'
                      : 'bg-slate-50/70 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {preCleanChecks.generalCollection ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-300 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900">3. Recolha Geral</p>
                    <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                      Retirar todos os lixos e recolher roupas de cama, toalhas e panos usados.
                    </p>
                  </div>
                </button>
              </div>
            </div>

            {/* Stage 1A: Damage & Incident Reports */}
            <div id="section-damage" className="scroll-mt-16">
              <DamageSection
                damageReports={damageReports}
                setDamageReports={setDamageReports}
                roomNames={rooms.map((r) => r.name)}
                reportContext={currentReport}
              />
            </div>

            {/* Stage 1B: Inventory & Amenities Tracker */}
            <div id="section-inventory" className="scroll-mt-16">
              <InventorySection inventory={inventory} setInventory={setInventory} />
            </div>

            {/* Stage 1C: Linen & Towels Management */}
            <div id="section-linen" className="scroll-mt-16">
              <LinenSection linen={linen} setLinen={setLinen} />
            </div>

            {/* Stages 2, 3 & 4: Room by Room Inspection in Protocol Order */}
            <div id="section-rooms" className="scroll-mt-16">
              <RoomChecklistSection
                rooms={rooms}
                setRooms={setRooms}
                onAddDamageQuick={handleAddDamageQuick}
                onOpenPhotoModal={(roomIdx) => setPhotoModalRoomIndex(roomIdx)}
                activeRoomIndex={activeRoomIndex}
                onChangeRoomIndex={setActiveRoomIndex}
              />
            </div>

            {/* Stage 5: Floor Finalization, Final Review & Signature */}
            <div id="section-finalize" className="space-y-5 scroll-mt-16">
              <div className="bg-emerald-50/80 border border-emerald-200/80 rounded-2xl p-4 sm:p-5 flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div className="space-y-1 text-xs sm:text-sm text-emerald-950">
                  <p className="font-bold">Etapa 5 · Finalização de Pisos e Conferência Final</p>
                  <p className="text-xs text-emerald-900/90 leading-relaxed">
                    Passe pano nos pisos de dentro para fora (dos quartos/sala até a porta de entrada), posicione os itens de boas-vindas (águas, café/chá), confira os{' '}
                    <strong className="tabular-nums">
                      {okChecklistItems}/{totalChecklistItems} itens
                    </strong>{' '}
                    e anexe as fotos antes de assinar e emitir o relatório.
                  </p>
                </div>
              </div>

              {/* Digital Signature Pad */}
              <DigitalSignaturePad
                signerName={cleanerInfo.name}
                signatureDataUrl={signatureDataUrl}
                onSaveSignature={(dataUrl) => setSignatureDataUrl(dataUrl)}
                onClearSignature={() => setSignatureDataUrl(undefined)}
              />

              {/* Bottom Finalize Floating Card */}
              <div className="bg-slate-900 text-white rounded-3xl p-5 sm:p-6 shadow-xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <div className="flex items-center space-x-2">
                    <ShieldCheck className="w-6 h-6 text-emerald-400 shrink-0" />
                    <h3 className="font-extrabold text-base sm:text-lg">Finalizar e Emitir Relatório</h3>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
                    Progresso atual: {completionPercentage}% ({okChecklistItems} de {totalChecklistItems} itens). Gera o relatório com fotos, horários e assinatura digital.
                  </p>
                </div>

                <div className="flex items-center space-x-3 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => setShowSummaryModal(true)}
                    className="w-full sm:w-auto bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-600 hover:to-teal-500 text-slate-950 font-extrabold px-6 py-3.5 rounded-2xl shadow-lg flex items-center justify-center space-x-2 transition-all transform active:scale-95 text-sm min-h-[48px] whitespace-nowrap"
                  >
                    <FileCheck className="w-5 h-5 shrink-0" />
                    <span>Concluir e Ver Relatório</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Instructions Tab */}
        {activeTab === 'instructions' && (
          <InstructionsSection
            totalChecklistItems={totalChecklistItems}
            okChecklistItems={okChecklistItems}
            completionPercentage={completionPercentage}
            onJumpToChecklist={handleJumpToChecklist}
          />
        )}

        {/* History Tab */}
        {activeTab === 'history' && (
          <HistorySection
            reportsHistory={reportsHistory}
            onViewReport={(rep) => {
              setViewingHistoryReport(rep);
            }}
            onDeleteReport={handleDeleteHistoryReport}
            onReopenReport={(rep) => {
              setSelectedPropertyId(rep.propertyId);
              setInspectionDate(rep.inspectionDate);
              setStartTime(rep.startTime);
              setCleanerInfo({
                name: rep.cleanerName,
                phone: rep.cleanerPhone,
              });
              setRooms(rep.rooms);
              setInventory(rep.inventory);
              setLinen(rep.linen);
              setDamageReports(rep.damageReports);
              setSignatureDataUrl(rep.signatureDataUrl);
              setActiveRoomIndex(0);
              setActiveTab('active_checklist');
            }}
          />
        )}

        {/* Properties Manager Tab */}
        {activeTab === 'properties' && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-5 sm:p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-4">Gestão dos Imóveis de Temporada</h2>
            <PropertyManagerModal
              isOpen={true}
              onClose={() => setActiveTab('active_checklist')}
              properties={properties}
              setProperties={setProperties}
            />
          </div>
        )}
      </main>

      {/* Photo Gallery Modal */}
      {photoModalRoomIndex !== null && rooms[photoModalRoomIndex] && (
        <PhotoGalleryModal
          isOpen={true}
          onClose={() => setPhotoModalRoomIndex(null)}
          roomName={rooms[photoModalRoomIndex].name}
          photos={rooms[photoModalRoomIndex].photos}
          onAddPhoto={(url) => handleAddPhotoToRoom(photoModalRoomIndex, url)}
          onRemovePhoto={(pIdx) => handleRemovePhotoFromRoom(photoModalRoomIndex, pIdx)}
        />
      )}

      {/* Summary & Export Modal */}
      <SummaryAndExportModal
        isOpen={showSummaryModal}
        onClose={() => setShowSummaryModal(false)}
        report={currentReport}
        onFinalizeReport={handleFinalizeReport}
      />

      {/* Viewing History Report Modal */}
      {viewingHistoryReport && (
        <SummaryAndExportModal
          isOpen={true}
          onClose={() => setViewingHistoryReport(null)}
          report={viewingHistoryReport}
          onFinalizeReport={() => setViewingHistoryReport(null)}
        />
      )}

      {/* Property Manager Modal trigger */}
      {showPropertyManagerModal && (
        <PropertyManagerModal
          isOpen={showPropertyManagerModal}
          onClose={() => setShowPropertyManagerModal(false)}
          properties={properties}
          setProperties={setProperties}
        />
      )}
    </div>
  );
}
