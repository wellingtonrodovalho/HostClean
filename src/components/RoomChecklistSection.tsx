import React, { useState, useRef } from 'react';
import { RoomChecklist, ItemStatus, ChecklistItem } from '../types';
import {
  UtensilsCrossed,
  Tv,
  BedDouble,
  Bath,
  Sun,
  Shirt,
  Plus,
  Circle,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  HelpCircle,
  Camera,
  Sparkles,
  Trash2,
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  CheckCheck,
  X,
} from 'lucide-react';

interface RoomChecklistSectionProps {
  rooms: RoomChecklist[];
  setRooms: React.Dispatch<React.SetStateAction<RoomChecklist[]>>;
  onAddDamageQuick: (roomName: string, itemDescription: string) => void;
  onOpenPhotoModal: (roomIndex: number) => void;
  activeRoomIndex?: number;
  onChangeRoomIndex?: (index: number) => void;
}

export const RoomChecklistSection: React.FC<RoomChecklistSectionProps> = ({
  rooms,
  setRooms,
  onAddDamageQuick,
  onOpenPhotoModal,
  activeRoomIndex: controlledRoomIndex,
  onChangeRoomIndex,
}) => {
  const [internalRoomIndex, setInternalRoomIndex] = useState(0);
  const activeRoomIndex = controlledRoomIndex !== undefined ? controlledRoomIndex : internalRoomIndex;
  const setActiveRoomIndex = (val: number | ((prev: number) => number)) => {
    const nextIdx = typeof val === 'function' ? val(activeRoomIndex) : val;
    if (onChangeRoomIndex) {
      onChangeRoomIndex(nextIdx);
    } else {
      setInternalRoomIndex(nextIdx);
    }
  };
  const [newItemLabel, setNewItemLabel] = useState('');
  const [newRoomName, setNewRoomName] = useState('');
  const [showAddRoomModal, setShowAddRoomModal] = useState(false);
  const [showRoomPicker, setShowRoomPicker] = useState(false);
  const sectionTopRef = useRef<HTMLDivElement>(null);

  const activeRoom = rooms[activeRoomIndex] || rooms[0];

  // Helper for room icon
  const getRoomIcon = (iconName: string) => {
    switch (iconName) {
      case 'UtensilsCrossed':
        return <UtensilsCrossed className="w-4 h-4" />;
      case 'Tv':
        return <Tv className="w-4 h-4" />;
      case 'BedDouble':
        return <BedDouble className="w-4 h-4" />;
      case 'Bath':
        return <Bath className="w-4 h-4" />;
      case 'Sun':
        return <Sun className="w-4 h-4" />;
      case 'Shirt':
        return <Shirt className="w-4 h-4" />;
      default:
        return <Sparkles className="w-4 h-4" />;
    }
  };

  const handleStatusChange = (roomIdx: number, itemId: string, status: ItemStatus) => {
    let nextStatus: ItemStatus = status;

    setRooms((prev) => {
      const next = [...prev];
      const room = { ...next[roomIdx] };
      const items = room.items.map((item) => {
        if (item.id === itemId) {
          nextStatus = item.status === status ? 'pending' : status;
          return { ...item, status: nextStatus };
        }
        return item;
      });
      room.items = items;

      const allDone = items.length > 0 && items.every((i) => i.status !== 'pending');
      room.completed = allDone;

      next[roomIdx] = room;
      return next;
    });

    if (nextStatus === 'damaged') {
      const item = activeRoom.items.find((i) => i.id === itemId);
      if (item) {
        onAddDamageQuick(activeRoom.name, item.label);
      }
    }
  };

  const handleNotesChange = (roomIdx: number, itemId: string, notes: string) => {
    setRooms((prev) => {
      const next = [...prev];
      const room = { ...next[roomIdx] };
      room.items = room.items.map((item) => (item.id === itemId ? { ...item, notes } : item));
      next[roomIdx] = room;
      return next;
    });
  };

  const handleAddItem = () => {
    if (!newItemLabel.trim()) return;
    const newItem: ChecklistItem = {
      id: `custom-item-${Date.now()}`,
      label: newItemLabel.trim(),
      status: 'pending',
    };

    setRooms((prev) => {
      const next = [...prev];
      const room = { ...next[activeRoomIndex] };
      room.items = [...room.items, newItem];
      room.completed = false;
      next[activeRoomIndex] = room;
      return next;
    });

    setNewItemLabel('');
  };

  const handleAddRoom = () => {
    if (!newRoomName.trim()) return;
    const newRoom: RoomChecklist = {
      id: `room-custom-${Date.now()}`,
      name: newRoomName.trim(),
      iconName: 'Sparkles',
      completed: false,
      photos: [],
      items: [
        { id: `item-c1-${Date.now()}`, label: 'Limpeza geral das superfícies e móveis', status: 'pending' },
        { id: `item-c2-${Date.now()}`, label: 'Verificação de lixeiras e organização', status: 'pending' },
      ],
    };

    setRooms((prev) => [...prev, newRoom]);
    setActiveRoomIndex(rooms.length);
    setNewRoomName('');
    setShowAddRoomModal(false);
  };

  const handleRemoveItem = (itemId: string) => {
    setRooms((prev) => {
      const next = [...prev];
      const room = { ...next[activeRoomIndex] };
      room.items = room.items.filter((i) => i.id !== itemId);
      next[activeRoomIndex] = room;
      return next;
    });
  };

  const handleMarkAllOkInRoom = (roomIdx: number) => {
    setRooms((prev) => {
      const next = [...prev];
      const room = { ...next[roomIdx] };
      room.items = room.items.map((item) => ({ ...item, status: 'ok' as ItemStatus }));
      room.completed = true;
      next[roomIdx] = room;
      return next;
    });
  };

  const scrollToRoomTop = () => {
    sectionTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectRoom = (idx: number, shouldScroll = false) => {
    setActiveRoomIndex(idx);
    setShowRoomPicker(false);
    if (shouldScroll) {
      scrollToRoomTop();
    }
  };

  const handleNextRoom = (shouldScroll = false) => {
    if (activeRoomIndex < rooms.length - 1) {
      setActiveRoomIndex((prev) => prev + 1);
      if (shouldScroll) {
        scrollToRoomTop();
      }
    }
  };

  const handlePrevRoom = (shouldScroll = false) => {
    if (activeRoomIndex > 0) {
      setActiveRoomIndex((prev) => prev - 1);
      if (shouldScroll) {
        scrollToRoomTop();
      }
    }
  };

  // Overall progress
  const totalItemsCount = rooms.reduce((acc, r) => acc + r.items.length, 0);
  const okItemsCount = rooms.reduce(
    (acc, r) => acc + r.items.filter((i) => i.status === 'ok' || i.status === 'na').length,
    0
  );
  const progressPercent = totalItemsCount > 0 ? Math.round((okItemsCount / totalItemsCount) * 100) : 0;

  const activeRoomOkCount = activeRoom
    ? activeRoom.items.filter((i) => i.status === 'ok' || i.status === 'na').length
    : 0;
  const activeRoomHasDamage = activeRoom
    ? activeRoom.items.some((i) => i.status === 'damaged')
    : false;
  const activeRoomHasAttention = activeRoom
    ? activeRoom.items.some((i) => i.status === 'attention')
    : false;
  const activeRoomComplete =
    activeRoom && activeRoom.items.length > 0 && activeRoomOkCount === activeRoom.items.length;

  return (
    <div
      ref={sectionTopRef}
      className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-4 sm:p-6 mb-6 scroll-mt-16 overflow-hidden"
    >
      {/* Title & Overall Progress Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-slate-100">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-emerald-700 mb-0.5">
            Etapas 2, 3 e 4 · Ordem Recomendada de Limpeza
          </p>
          <div className="flex flex-wrap items-baseline justify-between sm:justify-start gap-x-2.5 gap-y-1">
            <h2 className="text-base sm:text-lg font-bold text-slate-800 leading-snug">
              Verificação de Ambientes
            </h2>
            <span className="text-xs font-semibold text-slate-500 whitespace-nowrap shrink-0 tabular-nums">
              {okItemsCount}/{totalItemsCount} itens ok
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Ordem: Áreas Molhadas (Cozinha e Banheiros) · Áreas Secas (Quartos e Sala) · Externa e Lavanderia.
          </p>
        </div>

        {/* Progress Bar */}
        <div className="w-full sm:w-64 bg-slate-50 rounded-xl p-3 border border-slate-200/70 shrink-0">
          <div className="flex justify-between items-center text-xs font-semibold text-slate-700 mb-1.5">
            <span>Progresso da Higienização</span>
            <span className="text-emerald-700 font-bold tabular-nums">{progressPercent}%</span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-emerald-500 to-teal-400 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Unified Zero-Overflow Room Switcher */}
      <div className="my-4 space-y-3">
        {/* Quick Prev / Picker / Next Stepper */}
        <div className="bg-slate-900 text-white rounded-2xl p-2 flex items-center gap-2 border border-slate-800 shadow-xs w-full min-w-0">
          <button
            type="button"
            onClick={() => handlePrevRoom(false)}
            disabled={activeRoomIndex === 0}
            aria-label="Ambiente anterior"
            className={`shrink-0 w-11 h-11 rounded-xl flex items-center justify-center transition-all ${
              activeRoomIndex === 0
                ? 'opacity-35 bg-slate-800/70 text-slate-500 cursor-not-allowed'
                : 'bg-slate-800 hover:bg-slate-700 text-white active:scale-95 border border-slate-700'
            }`}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => setShowRoomPicker(true)}
            className="flex-1 min-w-0 min-h-[44px] px-3 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-800 active:scale-[0.99] border border-slate-700/80 flex items-center justify-between gap-2 text-left transition-all"
            aria-label="Abrir lista de ambientes"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-300 tabular-nums">
                <span className="whitespace-nowrap">
                  Ambiente {activeRoomIndex + 1} de {rooms.length}
                </span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                {activeRoomHasDamage ? (
                  <span className="text-rose-400 font-semibold whitespace-nowrap">Com avaria</span>
                ) : activeRoomHasAttention ? (
                  <span className="text-amber-400 font-semibold whitespace-nowrap">Com ressalva</span>
                ) : activeRoomComplete ? (
                  <span className="text-emerald-400 font-semibold whitespace-nowrap">Completo</span>
                ) : (
                  <span className="text-slate-300 whitespace-nowrap">
                    {activeRoomOkCount}/{activeRoom?.items.length || 0} ok
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 mt-0.5 min-w-0">
                <span className="text-emerald-400 shrink-0">
                  {activeRoom && getRoomIcon(activeRoom.iconName)}
                </span>
                <span className="text-sm font-bold text-white truncate">
                  {activeRoom?.name}
                </span>
              </div>
            </div>

            <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => handleNextRoom(false)}
            disabled={activeRoomIndex === rooms.length - 1}
            aria-label="Próximo ambiente"
            className={`shrink-0 w-11 h-11 rounded-xl flex items-center justify-center transition-all ${
              activeRoomIndex === rooms.length - 1
                ? 'opacity-35 bg-slate-800/70 text-slate-500 cursor-not-allowed'
                : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 active:scale-95 shadow-xs'
            }`}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Direct 1-Tap Room Grid (all rooms visible at a glance, zero horizontal scroll) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
          {rooms.map((room, idx) => {
            const roomOkCount = room.items.filter((i) => i.status === 'ok' || i.status === 'na').length;
            const roomHasDamage = room.items.some((i) => i.status === 'damaged');
            const roomHasAttention = room.items.some((i) => i.status === 'attention');
            const isComplete = roomOkCount === room.items.length && room.items.length > 0;
            const isActive = idx === activeRoomIndex;

            return (
              <button
                key={room.id}
                type="button"
                onClick={() => handleSelectRoom(idx)}
                className={`min-h-[44px] w-full min-w-0 px-2.5 py-2 rounded-xl text-xs font-semibold transition-all border flex items-center gap-2 text-left active:scale-[0.98] ${
                  isActive
                    ? 'bg-slate-900 text-white border-slate-900 shadow-sm ring-2 ring-emerald-500/25'
                    : 'bg-slate-50 text-slate-700 border-slate-200/90 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className={`shrink-0 ${isActive ? 'text-emerald-400' : 'text-slate-500'}`}>
                  {getRoomIcon(room.iconName)}
                </span>

                <span className="truncate flex-1 min-w-0 leading-tight">{room.name}</span>

                <span className="shrink-0 flex items-center tabular-nums">
                  {roomHasDamage ? (
                    <XCircle className="w-3.5 h-3.5 text-rose-500" />
                  ) : roomHasAttention ? (
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                  ) : isComplete ? (
                    <CheckCircle2
                      className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-400' : 'text-emerald-600'}`}
                    />
                  ) : (
                    <span className={`text-[10px] ${isActive ? 'text-slate-300' : 'text-slate-500'}`}>
                      {roomOkCount}/{room.items.length}
                    </span>
                  )}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setShowAddRoomModal(true)}
            className="min-h-[44px] w-full min-w-0 px-2.5 py-2 rounded-xl text-xs font-semibold bg-emerald-50/80 text-emerald-700 hover:bg-emerald-100 border border-dashed border-emerald-300 transition-colors flex items-center justify-center gap-1.5 active:scale-[0.98]"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Novo Cômodo</span>
          </button>
        </div>
      </div>

      {/* Active Room Content */}
      {activeRoom && (
        <div className="pt-3 border-t border-slate-100 space-y-4">
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/70 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2.5 bg-slate-900 text-emerald-400 rounded-xl shrink-0">
                  {getRoomIcon(activeRoom.iconName)}
                </div>
                <div className="min-w-0">
                  {activeRoom.stageLabel && (
                    <p className="text-[11px] font-semibold text-emerald-700 truncate">
                      {activeRoom.stageLabel}
                    </p>
                  )}
                  <h3 className="font-bold text-slate-800 text-sm sm:text-base leading-snug truncate">
                    {activeRoom.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                    {activeRoomOkCount} de {activeRoom.items.length} itens ok · {activeRoom.photos.length}{' '}
                    {activeRoom.photos.length === 1 ? 'foto' : 'fotos'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 shrink-0 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => handleMarkAllOkInRoom(activeRoomIndex)}
                  className="flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-2 rounded-xl text-xs shadow-2xs transition-all active:scale-95 min-h-[40px] whitespace-nowrap"
                  title="Marcar todos os itens deste cômodo como OK"
                >
                  <CheckCheck className="w-4 h-4 shrink-0" />
                  <span>Marcar Todos OK</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenPhotoModal(activeRoomIndex)}
                  className="flex items-center justify-center gap-1.5 bg-white text-slate-700 hover:bg-slate-100 border border-slate-300 font-semibold px-3 py-2 rounded-xl text-xs shadow-2xs transition-all active:scale-95 min-h-[40px] whitespace-nowrap tabular-nums"
                >
                  <Camera className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Fotos ({activeRoom.photos.length})</span>
                </button>
              </div>
            </div>

            {activeRoom.stageTip && (
              <p className="text-xs text-slate-600 leading-relaxed pt-2.5 border-t border-slate-200/70">
                <strong className="text-slate-700">Orientação:</strong> {activeRoom.stageTip}
              </p>
            )}
          </div>

          {/* Photos Thumbnails preview if any */}
          {activeRoom.photos.length > 0 && (
            <div className="flex items-center space-x-2 overflow-x-auto py-2">
              {activeRoom.photos.map((photo, pIdx) => (
                <div key={pIdx} className="relative group shrink-0">
                  <img
                    src={photo}
                    alt={`Foto ${pIdx + 1}`}
                    className="w-16 h-16 object-cover rounded-lg border border-slate-200 shadow-2xs"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center space-x-1">
                    <button
                      onClick={() => onOpenPhotoModal(activeRoomIndex)}
                      className="p-1 bg-white rounded-full text-slate-800"
                    >
                      <ImageIcon className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* N/A Explanation Note */}
          <div className="flex items-start gap-2 px-3 py-2 rounded-xl bg-slate-50/90 border border-slate-200/70 text-[11px] sm:text-xs text-slate-600 leading-relaxed">
            <HelpCircle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <p>
              <strong className="text-slate-700">N/A (Não se aplica):</strong> utilize quando o item não existir ou não fizer parte deste imóvel (ex.: churrasqueira, cafeteira ou rede ausentes).
            </p>
          </div>

          {/* Checklist Items List */}
          <div className="space-y-2.5 mt-2">
            {activeRoom.items.map((item) => {
              return (
                <div
                  key={item.id}
                  className={`p-3.5 rounded-xl border transition-all ${
                    item.status === 'damaged'
                      ? 'bg-rose-50/70 border-rose-200'
                      : item.status === 'attention'
                      ? 'bg-amber-50/70 border-amber-200'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="flex items-start space-x-3 flex-1">
                      <div className="mt-0.5 shrink-0">
                        {item.status === 'pending' && <Circle className="w-5 h-5 text-slate-300" />}
                        {item.status === 'ok' && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
                        {item.status === 'attention' && <AlertTriangle className="w-5 h-5 text-amber-500" />}
                        {item.status === 'damaged' && <XCircle className="w-5 h-5 text-rose-600" />}
                        {item.status === 'na' && <HelpCircle className="w-5 h-5 text-slate-400" />}
                      </div>

                      <div className="flex-1">
                        <p className="text-xs sm:text-sm font-medium text-slate-800 leading-snug">{item.label}</p>

                        {/* Item note if added */}
                        <div className="mt-2">
                          <input
                            type="text"
                            placeholder="Observação (opcional, ex: marcas leves de desgaste)"
                            value={item.notes || ''}
                            onChange={(e) => handleNotesChange(activeRoomIndex, item.id, e.target.value)}
                            className="w-full text-xs bg-slate-50/80 border border-slate-200 rounded-md px-2.5 py-1 text-slate-700 placeholder:text-slate-400 focus:bg-white focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Action Status Buttons */}
                    <div className="flex items-center gap-1.5 shrink-0 w-full md:w-auto mt-1 md:mt-0">
                      <div className="grid grid-cols-4 gap-1.5 flex-1 md:flex md:items-center">
                        <button
                          type="button"
                          onClick={() => handleStatusChange(activeRoomIndex, item.id, 'ok')}
                          className={`py-2 md:py-1.5 px-1.5 md:px-2.5 rounded-xl md:rounded-lg text-[11px] sm:text-xs font-bold transition-all border flex items-center justify-center gap-1 min-h-[40px] md:min-h-[34px] whitespace-nowrap ${
                            item.status === 'ok'
                              ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                              : 'bg-slate-100 text-slate-700 border-slate-200 active:bg-slate-200'
                          }`}
                          title="Conforme / Limpo"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0 hidden sm:block" />
                          <span>OK</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleStatusChange(activeRoomIndex, item.id, 'attention')}
                          className={`py-2 md:py-1.5 px-1.5 md:px-2.5 rounded-xl md:rounded-lg text-[11px] sm:text-xs font-bold transition-all border flex items-center justify-center gap-1 min-h-[40px] md:min-h-[34px] whitespace-nowrap ${
                            item.status === 'attention'
                              ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
                              : 'bg-slate-100 text-slate-700 border-slate-200 active:bg-slate-200'
                          }`}
                          title="Atenção / Ressalva"
                        >
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0 hidden sm:block" />
                          <span>Atenção</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleStatusChange(activeRoomIndex, item.id, 'damaged')}
                          className={`py-2 md:py-1.5 px-1.5 md:px-2.5 rounded-xl md:rounded-lg text-[11px] sm:text-xs font-bold transition-all border flex items-center justify-center gap-1 min-h-[40px] md:min-h-[34px] whitespace-nowrap ${
                            item.status === 'damaged'
                              ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                              : 'bg-slate-100 text-slate-700 border-slate-200 active:bg-slate-200'
                          }`}
                          title="Avaria / Danificado"
                        >
                          <XCircle className="w-3.5 h-3.5 shrink-0 hidden sm:block" />
                          <span>Avaria</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleStatusChange(activeRoomIndex, item.id, 'na')}
                          className={`py-2 md:py-1.5 px-1.5 md:px-2.5 rounded-xl md:rounded-lg text-[11px] sm:text-xs font-bold transition-all border flex items-center justify-center min-h-[40px] md:min-h-[34px] whitespace-nowrap ${
                            item.status === 'na'
                              ? 'bg-slate-700 text-white border-slate-700'
                              : 'bg-slate-100 text-slate-500 border-slate-200 active:bg-slate-200'
                          }`}
                          title="N/A — Não se aplica (item não existente neste imóvel)"
                          aria-label="N/A - Não se aplica"
                        >
                          N/A
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item.id)}
                        className="w-10 h-10 md:w-8 md:h-8 flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl md:rounded-lg transition-colors shrink-0"
                        title="Remover este item"
                        aria-label="Remover item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add custom item form */}
          <div className="flex items-center gap-2 pt-3 min-w-0">
            <input
              type="text"
              placeholder={`Adicionar item para ${activeRoom.name}...`}
              value={newItemLabel}
              onChange={(e) => setNewItemLabel(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddItem()}
              className="flex-1 min-w-0 bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 focus:bg-white focus:ring-2 focus:ring-emerald-500 min-h-[42px]"
            />
            <button
              type="button"
              onClick={handleAddItem}
              className="shrink-0 bg-slate-900 text-white hover:bg-slate-800 font-bold px-3.5 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm flex items-center gap-1 shadow-xs min-h-[42px] whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>Adicionar</span>
            </button>
          </div>

          {/* Bottom Room Navigation Toolbar */}
          <div className="pt-5 mt-4 border-t border-slate-200/80 grid grid-cols-2 sm:flex sm:items-center sm:justify-between gap-2.5">
            <button
              type="button"
              onClick={() => handlePrevRoom(true)}
              disabled={activeRoomIndex === 0}
              className={`min-w-0 min-h-[44px] flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeRoomIndex === 0
                  ? 'opacity-40 bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 active:scale-95'
              }`}
            >
              <ChevronLeft className="w-4 h-4 shrink-0" />
              <span className="truncate">
                {activeRoomIndex > 0 ? rooms[activeRoomIndex - 1].name : 'Primeiro'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleNextRoom(true)}
              disabled={activeRoomIndex === rooms.length - 1}
              className={`min-w-0 min-h-[44px] flex items-center justify-center gap-1.5 px-3 sm:px-5 py-2.5 rounded-xl text-xs font-extrabold transition-all sm:order-3 ${
                activeRoomIndex === rooms.length - 1
                  ? 'opacity-40 bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                  : 'bg-emerald-500 hover:bg-emerald-600 text-slate-950 shadow-sm active:scale-95'
              }`}
            >
              <span className="truncate">
                {activeRoomIndex < rooms.length - 1 ? rooms[activeRoomIndex + 1].name : 'Último'}
              </span>
              <ChevronRight className="w-4 h-4 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => handleMarkAllOkInRoom(activeRoomIndex)}
              className="col-span-2 sm:col-span-1 sm:order-2 min-w-0 min-h-[44px] flex items-center justify-center gap-1.5 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-300 font-bold px-4 py-2.5 rounded-xl text-xs shadow-2xs active:scale-95"
            >
              <CheckCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="truncate">Marcar Todos OK neste Ambiente</span>
            </button>
          </div>
        </div>
      )}

      {/* Quick Room Picker Bottom Sheet (Mobile) / Modal (Desktop) */}
      {showRoomPicker && (
        <div
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4 z-50"
          onClick={() => setShowRoomPicker(false)}
        >
          <div
            className="bg-white rounded-t-3xl sm:rounded-2xl w-full sm:max-w-md max-h-[82vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile Drag Handle */}
            <div className="sm:hidden pt-3 pb-1 flex justify-center">
              <div className="w-10 h-1.5 bg-slate-300 rounded-full" />
            </div>

            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">Selecionar Ambiente</h3>
                <p className="text-xs text-slate-500 tabular-nums">
                  {rooms.length} ambientes · {okItemsCount}/{totalItemsCount} itens ok
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowRoomPicker(false)}
                className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors"
                aria-label="Fechar seletor de ambientes"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto p-3 space-y-2">
              {rooms.map((room, idx) => {
                const roomOkCount = room.items.filter(
                  (i) => i.status === 'ok' || i.status === 'na'
                ).length;
                const roomHasDamage = room.items.some((i) => i.status === 'damaged');
                const roomHasAttention = room.items.some((i) => i.status === 'attention');
                const isComplete = roomOkCount === room.items.length && room.items.length > 0;
                const isActive = idx === activeRoomIndex;

                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => handleSelectRoom(idx)}
                    className={`w-full min-h-[56px] px-3.5 py-2.5 rounded-2xl border flex items-center justify-between gap-3 text-left transition-all active:scale-[0.99] ${
                      isActive
                        ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                        : 'bg-slate-50/80 text-slate-800 border-slate-200/80 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          isActive
                            ? 'bg-slate-800 text-emerald-400'
                            : 'bg-white text-slate-600 border border-slate-200'
                        }`}
                      >
                        {getRoomIcon(room.iconName)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold truncate">{room.name}</p>
                        <p
                          className={`text-xs tabular-nums ${
                            isActive ? 'text-slate-300' : 'text-slate-500'
                          }`}
                        >
                          {roomOkCount}/{room.items.length} ok · {room.photos.length}{' '}
                          {room.photos.length === 1 ? 'foto' : 'fotos'}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center gap-1.5">
                      {roomHasDamage ? (
                        <span className="text-xs font-semibold text-rose-500 flex items-center gap-1">
                          <XCircle className="w-4 h-4" />
                          <span>Avaria</span>
                        </span>
                      ) : roomHasAttention ? (
                        <span className="text-xs font-semibold text-amber-500 flex items-center gap-1">
                          <AlertTriangle className="w-4 h-4" />
                          <span>Atenção</span>
                        </span>
                      ) : isComplete ? (
                        <CheckCircle2
                          className={`w-5 h-5 ${isActive ? 'text-emerald-400' : 'text-emerald-600'}`}
                        />
                      ) : (
                        <ChevronRight
                          className={`w-4 h-4 ${isActive ? 'text-slate-400' : 'text-slate-400'}`}
                        />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="p-3 border-t border-slate-100 bg-slate-50/70">
              <button
                type="button"
                onClick={() => {
                  setShowRoomPicker(false);
                  setShowAddRoomModal(true);
                }}
                className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs active:scale-[0.98] transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Adicionar Novo Cômodo</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Room Modal */}
      {showAddRoomModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-800 mb-1">Adicionar Novo Cômodo</h3>
            <p className="text-xs text-slate-500 mb-4">
              Digite o nome do novo ambiente para incluir no checklist de limpeza.
            </p>

            <input
              type="text"
              placeholder="Ex: Suíte Master, Churrasqueira, Garagem..."
              value={newRoomName}
              onChange={(e) => setNewRoomName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddRoom()}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 focus:ring-2 focus:ring-emerald-500 mb-5 min-h-[44px]"
            />

            <div className="flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setShowAddRoomModal(false)}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 min-h-[40px]"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleAddRoom}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm min-h-[40px]"
              >
                Criar Cômodo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
