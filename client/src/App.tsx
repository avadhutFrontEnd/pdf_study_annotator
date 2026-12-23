import AppHeader from './components/AppHeader';
import AnnotationsPanel from './components/AnnotationsPanel';
import ClearConfirmModal from './components/ClearConfirmModal';
import EditorToolbar from './components/EditorToolbar';
import LeftNavRail from './components/LeftNavRail';
import PagesPanel from './components/PagesPanel';
import PdfWorkspace from './components/PdfWorkspace';
import StatusBar from './components/StatusBar';
import { usePdfAnnotator } from './hooks/usePdfAnnotator';

export default function App() {
  const {
    fileInputRef,
    pdfDoc,
    fileName,
    annotations,
    updateAnnotations,
    currentPage,
    setCurrentPage,
    totalPages,
    zoom,
    setZoom,
    activeTool,
    setTool,
    activeColor,
    setActiveColor,
    lineStyle,
    setLineStyle,
    lineWeight,
    setLineWeight,
    saveStatus,
    hint,
    saveMessage,
    clearModalOpen,
    setClearModalOpen,
    listItems,
    loadFile,
    clearAll,
    emptyPageAnnotations,
    setHint,
    focusNoteId,
    setFocusNoteId,
    undo,
    redo,
    canUndo,
    canRedo,
    deleteListItem,
    copyListItemText,
    openListItem,
  } = usePdfAnnotator();

  return (
    <div className="flex h-full min-h-screen flex-col bg-gray-950">
      <h1 className="sr-only">PDF Study Annotator</h1>

      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        className="sr-only"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) loadFile(f);
        }}
      />

      <AppHeader
        fileName={fileName}
        saveStatus={saveStatus}
        onOpenPdf={() => fileInputRef.current?.click()}
        onClear={() => (fileName ? setClearModalOpen(true) : undefined)}
      />

      <EditorToolbar
        activeTool={activeTool}
        activeColor={activeColor}
        lineStyle={lineStyle}
        lineWeight={lineWeight}
        zoomLabel={`${Math.round(zoom * 100)}%`}
        onToolChange={setTool}
        onColorChange={setActiveColor}
        onLineStyleChange={setLineStyle}
        onLineWeightChange={setLineWeight}
        onZoomChange={(d) => setZoom((z) => Math.max(0.5, Math.min(2.5, z + d)))}
        onUndo={undo}
        onRedo={redo}
        canUndo={canUndo}
        canRedo={canRedo}
      />

      <div className="flex min-h-0 flex-1">
        <LeftNavRail />
        <PagesPanel
          pdfDoc={pdfDoc}
          currentPage={currentPage}
          zoom={zoom}
          onPageSelect={setCurrentPage}
        />
        <PdfWorkspace
          pdfDoc={pdfDoc}
          fileName={fileName}
          currentPage={currentPage}
          totalPages={totalPages}
          zoom={zoom}
          activeTool={activeTool}
          activeColor={activeColor}
          lineWeight={lineWeight}
          lineStyle={lineStyle}
          annotations={annotations}
          emptyPage={emptyPageAnnotations}
          onAnnotationsChange={updateAnnotations}
          onPageChange={setCurrentPage}
          onFileSelect={loadFile}
          onHint={setHint}
          focusNoteId={focusNoteId}
          onFocusNoteIdChange={setFocusNoteId}
        />
        <AnnotationsPanel
          items={listItems}
          onItemClick={openListItem}
          onDeleteItem={deleteListItem}
          onCopyItem={copyListItemText}
        />
      </div>

      <StatusBar hint={hint} saveMessage={saveMessage} />

      <ClearConfirmModal
        open={clearModalOpen}
        fileName={fileName}
        onClose={() => setClearModalOpen(false)}
        onConfirm={clearAll}
      />
    </div>
  );
}
