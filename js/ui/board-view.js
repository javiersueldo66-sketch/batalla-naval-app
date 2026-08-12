// Construye un tablero de `size`x`size` con encabezados de coordenadas
// (letras arriba, números a la izquierda) usando una única grilla CSS de
// (size+1) columnas — evita anidar grids y mantiene todo alineado.
export function buildLabeledBoard(size) {
  const wrap = document.createElement('div');
  wrap.className = 'board';
  wrap.style.setProperty('--cols', size + 1);

  wrap.appendChild(makeLabelCell(''));
  for (let c = 0; c < size; c++) {
    wrap.appendChild(makeLabelCell(String.fromCharCode(65 + c)));
  }

  const cellRefs = new Array(size * size);
  for (let r = 0; r < size; r++) {
    wrap.appendChild(makeLabelCell(String(r + 1)));
    for (let c = 0; c < size; c++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cell';
      btn.dataset.row = String(r);
      btn.dataset.col = String(c);
      wrap.appendChild(btn);
      cellRefs[r * size + c] = btn;
    }
  }

  return { wrap, cellRefs };
}

function makeLabelCell(text) {
  const span = document.createElement('div');
  span.className = 'board-label';
  span.textContent = text;
  return span;
}

// Sincroniza los botones de celda con el estado del modelo Board.
// revealShips=false oculta los barcos no impactados (niebla de guerra).
export function updateBoardView(cellRefs, board, { revealShips }) {
  const { size } = board;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const cell = board.grid[r][c];
      const btn = cellRefs[r * size + c];
      let visual = cell.state;
      if (!revealShips && visual === 'ship') visual = 'empty';

      btn.className = `cell cell--${visual}`;
      btn.textContent =
        visual === 'hit' ? '●' : visual === 'miss' ? '·' : visual === 'sunk' ? '✕' : '';
      btn.disabled = visual === 'hit' || visual === 'miss' || visual === 'sunk';
    }
  }
}

// Delegación de eventos: un solo listener por tablero en vez de uno por celda.
export function onBoardClick(wrap, handler) {
  wrap.addEventListener('click', (e) => {
    const btn = e.target.closest('.cell');
    if (!btn || btn.disabled) return;
    handler(Number(btn.dataset.row), Number(btn.dataset.col));
  });
}

export function onBoardHover(wrap, enterHandler, leaveHandler) {
  wrap.addEventListener('mouseover', (e) => {
    const btn = e.target.closest('.cell');
    if (!btn) return;
    enterHandler(Number(btn.dataset.row), Number(btn.dataset.col));
  });
  wrap.addEventListener('mouseleave', () => leaveHandler());
}
