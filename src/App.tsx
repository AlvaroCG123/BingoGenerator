import React, { useState, useCallback } from 'react';

// Tipagens
type BingoColumn = (number | string)[];
type BingoCardData = {
  B: BingoColumn;
  I: BingoColumn;
  N: BingoColumn;
  G: BingoColumn;
  O: BingoColumn;
};
type PageData = {
  id: number;
  cards: BingoCardData[];
};

// Constantes fora do componente para não recriar a cada render
const BINGO_LETTERS = ['B', 'I', 'N', 'G', 'O'];
const ROWS = [0, 1, 2, 3, 4];

// Lógica de geração de números
const generateCardNumbers = (maxNumber: number): BingoCardData => {
  const colSize = Math.floor(maxNumber / 5);
  
  const getUniqueNumbers = (start: number, end: number, count: number) => {
    const nums = new Set<number>();
    if (end - start + 1 < count) {
      return Array.from({ length: count }, (_, i) => start + i);
    }
    while (nums.size < count) {
      nums.add(Math.floor(Math.random() * (end - start + 1)) + start);
    }
    return Array.from(nums).sort((a, b) => a - b);
  };

  const bCol = getUniqueNumbers(1, colSize, 5);
  const iCol = getUniqueNumbers(colSize + 1, colSize * 2, 5);
  const nCol: BingoColumn = getUniqueNumbers(colSize * 2 + 1, colSize * 3, 4);
  const gCol = getUniqueNumbers(colSize * 3 + 1, colSize * 4, 5);
  const oCol = getUniqueNumbers(colSize * 4 + 1, maxNumber, 5);

  nCol.splice(2, 0, 'LOGO'); 

  return { B: bCol, I: iCol, N: nCol, G: gCol, O: oCol };
};

// COMPONENTE CARTELA MEMORIZADO
const BingoCard = React.memo(({ data, round, prize }: { data: BingoCardData; round: number; prize: string }) => (
  // Adicionado "break-inside-avoid" e removido o margin-bottom para não conflitar com a impressão
  <div className="flex flex-col items-center w-fit relative break-inside-avoid">
    <div className="absolute -top-5 -left-5 bg-red-600 text-white w-12 h-12 flex items-center justify-center rounded-full text-2xl font-black shadow-md border-[3px] border-white print:shadow-none z-20">
      {round}º
    </div>

    {/* Adicionado "break-inside-avoid" no container para evitar quebras no meio */}
    <div className="rounded-xl overflow-hidden shadow-lg border-[3px] border-blue-900 bg-white w-full print:shadow-sm relative z-10 flex flex-col break-inside-avoid">
      <table className="border-collapse w-full text-center bg-white">
        <thead>
          <tr className="bg-blue-900 text-white">
            {BINGO_LETTERS.map((letter) => (
              <th key={letter} className="py-1 px-1.5 text-2xl font-black tracking-widest border-b-4 border-red-600">
                {letter}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row) => (
            <tr key={row}>
              {BINGO_LETTERS.map((col) => {
                const cellData = data[col as keyof BingoCardData][row];
                const isCenter = col === 'N' && row === 2;
                return (
                  <td 
                    key={col} 
                    className={`border border-blue-100 h-14 w-14 font-bold p-1 
                      ${isCenter ? 'bg-white' : 'text-blue-950 text-2xl'}`}
                  >
                    {isCenter ? (
                      <div className="w-full h-full flex items-center justify-center">
                        <img 
                          src="/logo.png" 
                          alt="Logo Centro" 
                          loading="lazy"
                          className="w-12 h-12 object-contain opacity-90"
                        />
                      </div>
                    ) : (
                      cellData
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      
      <div className="bg-red-600 text-white font-black text-lg px-2 uppercase tracking-wider text-center border-t-[3px] border-blue-900">
        {prize}
      </div>
    </div>
  </div>
));

// COMPONENTE PÁGINA MEMORIZADO
const BingoPage = React.memo(({ page, headerText, isLast }: { page: PageData, headerText: string, isLast: boolean }) => (
  // Adicionado "shrink-0"
  <div
    className={`relative bg-white shadow-2xl print:shadow-none overflow-hidden box-border shrink-0 ${
      !isLast ? 'break-after-page' : ''
    }`}
    style={{ width: '297mm', height: '209mm' }}
  >
    <div 
      className="absolute inset-0 opacity-30 z-0" 
      style={{ 
        backgroundImage: 'radial-gradient(circle, #89a1c2 1.5px, transparent 1.5px)', 
        backgroundSize: '18px 18px' 
      }}>
    </div>

    <div className="absolute inset-0 z-0 pointer-events-none">
      <img 
        src="/logo.png" 
        alt="Logo Fundo" 
        loading="lazy"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-150 h-150 object-contain opacity-15 mix-blend-multiply z-0"
      />
    </div>

    <div className="absolute inset-0 mx-12 mt-12 mb-24 z-10">
      
      <div className="absolute top-6 left-1/2 -translate-x-1/2 w-105 flex items-center justify-center z-20">
        <h2 className="text-center text-4xl sm:text-5xl font-black text-red-600 uppercase tracking-widest drop-shadow-[0_2px_2px_rgba(0,0,0,0.3)] leading-tight">
          {headerText}
        </h2>
      </div>

      <div className="absolute top-[-2%] left-0">
        <BingoCard data={page.cards[0]} round={1} prize="R$ 200,00" />
      </div>
      <div className="absolute top-[-2%] right-0">
        <div className="absolute -top-8 right-6 bg-white border-[3px] border-blue-900 border-b-0 rounded-t-xl px-4 py-1 flex items-center gap-2 z-0">
          <span className="text-sm font-black text-red-600 uppercase tracking-wider">CARTELA N°</span>
          <span className="text-xl font-black text-blue-900 leading-none">{String(page.id).padStart(3, '0')}</span>
        </div>
        <div className="relative z-10">
          <BingoCard data={page.cards[1]} round={2} prize="R$ 300,00" />
        </div>
      </div>
      
      {/* Ajustado para top-[58%] para ganhar uma folga embaixo */}
      <div className="absolute top-[58%] left-1/2 -translate-x-1/2 -translate-y-1/2">
        <BingoCard data={page.cards[4]} round={5} prize="R$ 800,00" />
      </div>
      
      <div className="absolute top-[57%] left-0">
        <BingoCard data={page.cards[2]} round={3} prize="R$ 500,00" />
      </div>
      <div className="absolute top-[57%] right-0">
        <BingoCard data={page.cards[3]} round={4} prize="Um Rancho" />
      </div>
    </div>
  </div>
));

// Componente Principal
export default function App() {
  const [maxNumber, setMaxNumber] = useState<number>(75);
  const [pagesCount, setPagesCount] = useState<number>(1);
  const [pages, setPages] = useState<PageData[]>([]);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [headerText, setHeaderText] = useState<string>('BINGO DO A.A MICHAELA');

  const handleGenerate = useCallback(() => {
    setIsGenerating(true);
    setPages([]);
    
    let currentChunk = 0;
    const chunkSize = 20; 
    
    const generateChunk = () => {
      const start = currentChunk * chunkSize;
      const end = Math.min(start + chunkSize, pagesCount);
      const newChunk: PageData[] = [];
      
      for (let i = start; i < end; i++) {
        newChunk.push({
          id: i + 1,
          cards: Array.from({ length: 5 }, () => generateCardNumbers(maxNumber)),
        });
      }
      
      setPages(prev => [...prev, ...newChunk]);
      currentChunk++;
      
      if (currentChunk * chunkSize < pagesCount) {
        setTimeout(generateChunk, 50); 
      } else {
        setIsGenerating(false);
      }
    };
    
    setTimeout(generateChunk, 50);
  }, [pagesCount, maxNumber]);

  return (
    <div className="min-h-screen bg-gray-200 font-sans">
      <div className="fixed top-0 left-0 w-full bg-white shadow-md p-4 flex justify-between items-center z-50 print:hidden border-b-4 border-red-600">
        <h1 className="text-xl font-black text-blue-900 italic uppercase">Gerador de Bingo</h1>
        <button
          onClick={() => window.print()}
          disabled={isGenerating || pages.length === 0}
          className="bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold py-2 px-6 rounded-lg transition-colors shadow-md border-2 border-red-800"
        >
          🖨️ Imprimir Cartelas
        </button>
      </div>

      <div className="pt-24 pb-8 px-4 flex justify-center print:hidden">
        <div className="bg-white p-6 rounded-2xl shadow-lg flex flex-col gap-4 w-full max-w-3xl border-[3px] border-blue-900 relative">
          
          <div className="flex flex-col sm:flex-row gap-4 w-full">
            <div className="flex-1">
              <label className="block text-sm font-bold text-blue-900 mb-2 uppercase">Título Superior</label>
              <input
                type="text"
                value={headerText}
                onChange={(e) => setHeaderText(e.target.value)}
                className="w-full border-2 border-gray-300 rounded-lg p-2.5 outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 font-bold text-blue-900"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 w-full items-end">
            <div className="flex-1">
              <label className="block text-sm font-bold text-blue-900 mb-2 uppercase">Máximo de Pedras</label>
              <input
                type="number"
                value={maxNumber}
                onChange={(e) => setMaxNumber(Number(e.target.value))}
                className="w-full border-2 border-gray-300 rounded-lg p-2.5 outline-none focus:border-red-600 font-bold text-blue-900"
                min={25}
                max={100}
              />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-bold text-blue-900 mb-2 uppercase">Qtd. Cartelas (Páginas)</label>
              <input
                type="number"
                value={pagesCount}
                onChange={(e) => setPagesCount(Number(e.target.value))}
                className="w-full border-2 border-gray-300 rounded-lg p-2.5 outline-none focus:border-red-600 font-bold text-blue-900"
                min={1}
              />
            </div>
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="bg-blue-900 hover:bg-blue-950 disabled:bg-blue-400 text-white font-black uppercase tracking-wider py-2.5 px-8 rounded-lg transition-colors shadow-md h-11.5 border-2 border-blue-950 w-full sm:w-auto"
            >
              {isGenerating ? 'Gerando...' : 'Gerar'}
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center pb-12 print:pb-0">
        {pages.map((page, index) => (
          <BingoPage 
            key={page.id} 
            page={page} 
            headerText={headerText} 
            isLast={index === pages.length - 1} 
          />
        ))}
        {pages.length === 0 && !isGenerating && (
          <p className="text-gray-500 font-bold print:hidden mt-10">
            Configure e clique em "Gerar" para visualizar as cartelas.
          </p>
        )}
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          @page { size: A4 landscape; margin: 0; }
          body { margin: 0; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; background: white; }
          .break-after-page { page-break-after: always; }
        }
      `}} />
    </div>
  );
}