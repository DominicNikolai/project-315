import { useEffect, useRef, useState, Fragment } from 'react';

const FIELD = 65;
const BLUR = 25;
const WIDTH = 5;
const COLOR = '#a537fd';

const randomInRange = (min, max) => Math.floor(Math.random() * (max - min)) + min;

const generateSegments = (startX, startY) => {
  const result = [];
  let refX = startX;
  let refY = startY;

  const getDistance = (x, y) => {
    const xLength = window.innerWidth / 2 - x;
    const yLength = window.innerHeight / 2 - y;
    return Math.sqrt(xLength * xLength + yLength * yLength);
  };

  const addSegment = (refX, refY) => {
    const angleToCenter =
      Math.atan2(window.innerHeight / 2 - refY, window.innerWidth / 2 - refX) *
      (180 / Math.PI);
    const lowerAngle = angleToCenter - FIELD;
    const upperAngle = angleToCenter + FIELD;
    const angle = (randomInRange(lowerAngle, upperAngle) * Math.PI) / 180;
    const distance = getDistance(refX, refY);
    const radius = randomInRange(10, Math.min(60, distance));
    const x = refX + radius * Math.cos(angle);
    const y = refY + radius * Math.sin(angle);
    refX = x;
    refY = y;
    result.push([x, y]);
    if (getDistance(x, y) > 100) addSegment(x, y);
  };

  addSegment(refX, refY);
  return result;
};

export default function App() {
  const [active, setActive] = useState(false);
  const x = useRef(0);
  const y = useRef(0);
  const canvas = useRef(null);
  const context = useRef(null);
  const draw = useRef(null);

  const drawLine = (xPos, yPos) => {
    const ctx = context.current;
    ctx.beginPath();
    ctx.moveTo(xPos, yPos);
    const segments = generateSegments(xPos, yPos);
    segments.forEach(([sx, sy]) => ctx.lineTo(sx, sy));
    ctx.lineTo(window.innerWidth / 2, window.innerHeight / 2);
    ctx.stroke();
  };

  const startDraw = () => {
    const ctx = context.current;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    drawLine(x.current, y.current);
    draw.current = requestAnimationFrame(startDraw);
  };

  const setCanvasProperties = () => {
    const cnv = canvas.current;
    cnv.width = window.innerWidth;
    cnv.height = window.innerHeight;
    context.current = cnv.getContext('2d');
    const ctx = context.current;
    ctx.lineWidth = WIDTH;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = COLOR;
    ctx.shadowColor = COLOR;
    ctx.shadowBlur = BLUR;
  };

  const updateXY = e => {
    x.current = e.touches?.[0]?.pageX ?? e.pageX;
    y.current = e.touches?.[0]?.pageY ?? e.pageY;
  };

  const updateAndStart = e => {
    setActive(true);
    updateXY(e);
  };

  useEffect(() => {
    setCanvasProperties();
    const body = document.body;
    body.addEventListener('mousedown', updateAndStart);
    body.addEventListener('mousemove', updateXY);
    body.addEventListener('mouseup', () => setActive(false));
    body.addEventListener('touchstart', updateAndStart);
    body.addEventListener('touchmove', updateXY);
    body.addEventListener('touchend', () => setActive(false));
    window.addEventListener('resize', setCanvasProperties);

    return () => {
      body.removeEventListener('mousedown', updateAndStart);
      body.removeEventListener('mousemove', updateXY);
      body.removeEventListener('mouseup', () => setActive(false));
      body.removeEventListener('touchstart', updateAndStart);
      body.removeEventListener('touchmove', updateXY);
      body.removeEventListener('touchend', () => setActive(false));
      window.removeEventListener('resize', setCanvasProperties);
    };
  }, []);

  useEffect(() => {
    if (active) {
      draw.current = requestAnimationFrame(startDraw);
    } else {
      context.current?.clearRect(0, 0, window.innerWidth, window.innerHeight);
      cancelAnimationFrame(draw.current);
      draw.current = null;
    }
  }, [active]);

  return (
    <Fragment>
      <canvas ref={canvas} />
      <div
        className={`tesla-coil__head ${active ? 'tesla-coil__head--active' : ''}`}
      />
      <div className='tesla-coil__body'>
        <div className='tesla-coil__ring' />
        <div className='tesla-coil__ring' />
        <div className='tesla-coil__ring' />
        <div className='tesla-coil__base'>
          <div />
          <div />
          <div />
        </div>
      </div>
    </Fragment>
  );
}
