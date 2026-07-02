import React, { useState } from 'react';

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

// Lógica de geração de números sem repetição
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
  const nCol = getUniqueNumbers(colSize * 2 + 1, colSize * 3, 4);
  const gCol = getUniqueNumbers(colSize * 3 + 1, colSize * 4, 5);
  const oCol = getUniqueNumbers(colSize * 4 + 1, maxNumber, 5);

  // O texto 'LOGO' serve apenas como marcador na matriz, 
  // a imagem real será renderizada no componente
  nCol.splice(2, 0, 'LOGO'); 

  return { B: bCol, I: iCol, N: nCol, G: gCol, O: oCol };
};

// Componente de Cartela Aumentada com Logo
const BingoCard = ({ data, round }: { data: BingoCardData; round: number }) => (
  <div className="flex flex-col items-center w-fit relative mt-4 ml-4">
    {/* Balão Vermelho da Rodada Maior */}
    <div className="absolute -top-6 -left-6 bg-red-600 text-white w-14 h-14 flex items-center justify-center rounded-full text-3xl font-black shadow-lg border-[3px] border-white print:shadow-none z-10">
      {round}º
    </div>

    <div className="rounded-xl overflow-hidden shadow-lg border-[3px] border-blue-900 bg-white w-full print:shadow-sm relative">
      <table className="border-collapse w-full text-center bg-white">
        <thead>
          <tr className="bg-blue-900 text-white">
            {['B', 'I', 'N', 'G', 'O'].map((letter) => (
              <th key={letter} className="py-2 px-1.5 text-2xl font-black tracking-widest border-b-[4px] border-red-600">
                {letter}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[0, 1, 2, 3, 4].map((row) => (
            <tr key={row}>
              {['B', 'I', 'N', 'G', 'O'].map((col) => {
                const cellData = data[col as keyof BingoCardData][row];
                const isCenter = col === 'N' && row === 2;
                return (
                  <td 
                    key={col} 
                    // Tamanho das células aumentado (h-[48px] w-[48px]) e fonte maior (text-xl/2xl)
                    className={`border border-blue-100 h-[48px] w-[48px] font-bold p-1 
                      ${isCenter ? 'bg-white' : 'text-blue-950 text-xl'}`}
                  >
                    {isCenter ? (
                      /* LOGO DO TIME NO CENTRO */
                      <div className="w-full h-full flex items-center justify-center">
                        <img 
                          src="/logo.png" 
                          alt="Logo A.A. Michaela" 
                          className="w-10 h-10 object-contain opacity-90"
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
    </div>
  </div>
);

// Componente Principal
export default function BingoGenerator() {
  const [maxNumber, setMaxNumber] = useState<number>(75);
  const [pagesCount, setPagesCount] = useState<number>(1);
  const [pages, setPages] = useState<PageData[]>([]);

  const handleGenerate = () => {
    const newPages: PageData[] = [];
    for (let i = 0; i < pagesCount; i++) {
      newPages.push({
        id: i + 1,
        cards: Array.from({ length: 5 }, () => generateCardNumbers(maxNumber)),
      });
    }
    setPages(newPages);
  };

  return (
    <div className="min-h-screen bg-gray-200 font-sans">
      {/* Botão de Impressão Fixo */}
      <div className="fixed top-0 left-0 w-full bg-white shadow-md p-4 flex justify-between items-center z-50 print:hidden border-b-4 border-red-600">
        <h1 className="text-xl font-black text-blue-900 italic uppercase">Gerador de Bingo</h1>
        <button
          onClick={() => window.print()}
          className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-6 rounded-lg transition-colors shadow-md border-2 border-red-800"
        >
          🖨️ Imprimir Cartelas
        </button>
      </div>

      {/* Painel de Configuração */}
      <div className="pt-24 pb-8 px-4 flex justify-center print:hidden">
        <div className="bg-white p-6 rounded-2xl shadow-lg flex gap-6 items-end w-full max-w-2xl border-[3px] border-blue-900 relative">
          <div className="flex-1">
            <label className="block text-sm font-bold text-blue-900 mb-2 uppercase">
              Máximo de Pedras
            </label>
            <input
              type="number"
              value={maxNumber}
              onChange={(e) => setMaxNumber(Number(e.target.value))}
              className="w-full border-2 border-gray-300 rounded-lg p-2.5 outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 font-bold text-blue-900"
              min={25}
              max={100}
            />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-bold text-blue-900 mb-2 uppercase">
              Qtd. de Folhas A4
            </label>
            <input
              type="number"
              value={pagesCount}
              onChange={(e) => setPagesCount(Number(e.target.value))}
              className="w-full border-2 border-gray-300 rounded-lg p-2.5 outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 font-bold text-blue-900"
              min={1}
            />
          </div>
          <button
            onClick={handleGenerate}
            className="bg-blue-900 hover:bg-blue-950 text-white font-black uppercase tracking-wider py-2.5 px-8 rounded-lg transition-colors shadow-md h-[46px] border-2 border-blue-950"
          >
            Gerar
          </button>
        </div>
      </div>

      {/* Área de Impressão */}
      {/* Removido o GAP e o PADDING-BOTTOM durante a impressão (print:gap-0 print:pb-0) */}
      <div className="flex flex-col items-center gap-10 pb-12 print:gap-0 print:pb-0">
        {pages.map((page, index) => (
          <div
            key={page.id}
            // A quebra de página (break-after-page) agora só entra se não for a última página
            className={`relative bg-white shadow-2xl print:shadow-none overflow-hidden box-border bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-50 via-white to-gray-100 ${
              index < pages.length - 1 ? 'break-after-page' : ''
            }`}
            style={{ width: '297mm', height: '209mm' }}
          >
            {/* Elementos decorativos de fundo */}
            <div className="absolute inset-0 opacity-10 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMiIgY3k9IjIiIHI9IjIiIGZpbGw9IiMwMDJENjIiLz48Y2lyY2xlIGN4PSIxMiIgY3k9IjEyIiByPSIyIiBmaWxsPSIjQzgxMDJFIi8+PC9zdmc+')]"></div>

            <div className="h-full w-full relative pt-10 pb-8 px-8 flex flex-col justify-between">
              
              {/* Número da Cartela Geral */}
              <div className="absolute top-4 right-8 bg-white border-[3px] border-blue-900 px-4 py-1.5 rounded-xl shadow-md z-10 flex items-center gap-3">
                <span className="text-sm font-black text-red-600 uppercase tracking-wider">Folha N°</span>
                <span className="text-2xl font-black text-blue-900 leading-none">{String(page.id).padStart(3, '0')}</span>
              </div>

              {/* LINHA SUPERIOR */}
              <div className="flex justify-between items-start w-full relative z-0">
                {/* Envolvendo a cartela 1 para não esmagar com o título */}
                <div className="w-fit z-10">
                  <BingoCard data={page.cards[0]} round={1} />
                </div>

                {/* Header Estilo Cartaz Central */}
                <div className="w-[320px] mt-2 flex justify-center flex-shrink-0 z-0 px-2">
                  <div className="text-center transform -skew-x-3 w-full">
                    <div className="bg-blue-900 p-4 rounded-xl shadow-xl border-[4px] border-white outline outline-[3px] outline-blue-900 relative">
                      <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-red-600 text-white text-xs font-black px-4 py-1 rounded-full uppercase border-2 border-white tracking-widest whitespace-nowrap">
                        Muita Sorte!
                      </div>
                      <h2 className="font-black flex flex-col items-center justify-center leading-none mt-2">
                        <span className="text-white text-4xl uppercase tracking-wider text-shadow-md">Festival</span>
                        <span className="bg-red-600 text-white text-lg px-2 rounded-md uppercase border border-red-700 my-1">De</span>
                        <span className="text-yellow-400 text-[2.75rem] uppercase tracking-tighter drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">
                          Prêmios
                        </span>
                      </h2>
                    </div>
                  </div>
                </div>

                {/* Envolvendo a cartela 2 */}
                <div className="w-fit z-10">
                  <BingoCard data={page.cards[1]} round={2} />
                </div>
              </div>

              {/* LINHA INFERIOR (3 Cartelas) */}
              <div className="flex justify-between items-end w-full mb-2 z-10">
                <BingoCard data={page.cards[2]} round={3} />
                <BingoCard data={page.cards[3]} round={4} />
                <BingoCard data={page.cards[4]} round={5} />
              </div>
              
            </div>
          </div>
        ))}
        {pages.length === 0 && (
          <p className="text-gray-500 font-bold print:hidden mt-10">
            Configure e clique em "Gerar" para visualizar as cartelas no estilo Festival.
          </p>
        )}
      </div>

      {/* Global CSS Inject */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          @page {
            size: A4 landscape;
            margin: 0;
          }
          body {
            margin: 0;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
            background: white;
          }
        }
        .text-shadow-md {
          text-shadow: 2px 2px 4px rgba(0,0,0,0.5);
        }
      `}} />
    </div>
  );
}