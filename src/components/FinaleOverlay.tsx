import { useEffect, useRef, useState } from 'react';
import { Box, Typography, Button } from '@mui/material';
import confetti from 'canvas-confetti';

interface Props {
  visible: boolean;
  leftName: string;
  rightName: string;
  onRestart: () => void;
  onNewNames: () => void;
}

// Heart emoji confetti shapes
function getHeartShapes() {
  const scalar = 2;
  return [
    confetti.shapeFromText({ text: '❤️', scalar }),
    confetti.shapeFromText({ text: '💖', scalar }),
    confetti.shapeFromText({ text: '💕', scalar }),
    confetti.shapeFromText({ text: '💘', scalar }),
  ];
}

function fireHeartFirework(shapes: confetti.Shape[]) {
  const colors = ['#ff0a54', '#ff477e', '#ff7096', '#ff85a1', '#ffd700', '#fff'];
  confetti({
    particleCount: 30,
    startVelocity: 30,
    spread: 360,
    origin: { x: Math.random() * 0.6 + 0.2, y: Math.random() * 0.3 + 0.2 },
    shapes,
    scalar: 2,
    gravity: 0.6,
    ticks: 150,
    colors,
  });
}

export default function FinaleOverlay({ visible, leftName, rightName, onRestart, onNewNames }: Props) {
  const firedRef = useRef(false);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const rafsRef = useRef<number[]>([]);
  const sparkleCanvasRef = useRef<HTMLCanvasElement>(null);
  const sparkleAnimRef = useRef(0);

  // Typewriter state
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [showButton, setShowButton] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [flashing, setFlashing] = useState(false);

  // Cleanup on unmount or hide
  useEffect(() => {
    if (!visible) {
      firedRef.current = false;
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
      rafsRef.current.forEach(cancelAnimationFrame);
      rafsRef.current = [];
      cancelAnimationFrame(sparkleAnimRef.current);
      setLine1('');
      setLine2('');
      setShowButton(false);
      setShaking(false);
      setFlashing(false);
    }
  }, [visible]);

  // Sparkle rain canvas
  useEffect(() => {
    if (!visible) return;
    const canvas = sparkleCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const sparkles: {
      x: number; y: number; size: number; speed: number;
      opacity: number; twinkle: number; drift: number;
      color: string;
    }[] = [];

    const sparkleColors = ['#fff', '#ffd700', '#ff69b4', '#ffb6c1', '#ff0a54'];
    for (let i = 0; i < 50; i++) {
      sparkles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height * -1,
        size: 1 + Math.random() * 3,
        speed: 0.5 + Math.random() * 2,
        opacity: Math.random(),
        twinkle: 0.02 + Math.random() * 0.04,
        drift: (Math.random() - 0.5) * 0.5,
        color: sparkleColors[Math.floor(Math.random() * sparkleColors.length)],
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const s of sparkles) {
        s.y += s.speed;
        s.x += s.drift + Math.sin(s.y * 0.01) * 0.5;
        s.opacity += s.twinkle;
        if (s.opacity > 1 || s.opacity < 0.2) s.twinkle *= -1;
        if (s.y > canvas.height) {
          s.y = -10;
          s.x = Math.random() * canvas.width;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, s.opacity);
        ctx.fillStyle = s.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = s.color;
        // 4-point star
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
          const angle = (i / 4) * Math.PI * 2 - Math.PI / 2;
          const ox = s.x + Math.cos(angle) * s.size * 2;
          const oy = s.y + Math.sin(angle) * s.size * 2;
          const ia = angle + Math.PI / 4;
          const ix = s.x + Math.cos(ia) * s.size * 0.5;
          const iy = s.y + Math.sin(ia) * s.size * 0.5;
          if (i === 0) ctx.moveTo(ox, oy);
          else ctx.lineTo(ox, oy);
          ctx.lineTo(ix, iy);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      sparkleAnimRef.current = requestAnimationFrame(animate);
    };
    sparkleAnimRef.current = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(sparkleAnimRef.current);
  }, [visible]);

  // Main orchestration
  useEffect(() => {
    if (!visible || firedRef.current) return;
    firedRef.current = true;

    const t = (ms: number) => new Promise<void>(r => {
      const id = setTimeout(r, ms);
      timersRef.current.push(id);
    });

    const typewrite = (setter: (s: string) => void, text: string, speed: number) =>
      new Promise<void>(resolve => {
        let i = 0;
        const interval = setInterval(() => {
          setter(text.slice(0, i + 1));
          i++;
          if (i >= text.length) { clearInterval(interval); resolve(); }
        }, speed);
      });

    let heartShapes: confetti.Shape[] = [];
    try { heartShapes = getHeartShapes(); } catch { /* fallback to default shapes */ }

    const colors = ['#ff0a54', '#ff477e', '#ff7096', '#ff85a1', '#fbb1bd', '#ffd700', '#fff'];

    (async () => {
      // Phase 1: Flash + Shake + center burst
      setFlashing(true);
      setShaking(true);
      await t(100);
      confetti({ particleCount: 80, spread: 120, origin: { x: 0.5, y: 0.5 }, colors, startVelocity: 40, ticks: 200 });
      await t(500);
      setFlashing(false);
      setShaking(false);

      // Phase 2: A few heart fireworks
      for (let i = 0; i < 3; i++) {
        const id = setTimeout(() => {
          if (heartShapes.length) fireHeartFirework(heartShapes);
          else confetti({ particleCount: 25, spread: 360, origin: { x: Math.random() * 0.6 + 0.2, y: Math.random() * 0.3 + 0.2 }, colors, startVelocity: 25, ticks: 150 });
        }, i * 500);
        timersRef.current.push(id);
      }

      // Phase 3: Typewriter messages
      await t(800);
      await typewrite(setLine1, 'Two souls, one destiny...', 70);
      await t(600);
      await typewrite(setLine2, `${leftName} & ${rightName} — forever and always.`, 60);

      // Phase 4: Final burst + shake
      await t(600);
      setShaking(true);
      confetti({ particleCount: 50, spread: 100, origin: { x: 0.3, y: 0.4 }, colors, startVelocity: 30, ticks: 150 });
      confetti({ particleCount: 50, spread: 100, origin: { x: 0.7, y: 0.4 }, colors, startVelocity: 30, ticks: 150 });
      await t(500);
      setShaking(false);

      // Phase 5: Show button
      await t(600);
      setShowButton(true);
    })();
  }, [visible, leftName, rightName]);

  if (!visible) return null;

  const floatingHearts = [...Array(15)].map((_, i) => {
    const emojis = ['❤️', '💖', '💗', '💕', '💘', '💝', '♥️', '🩷'];
    return (
      <Box
        key={i}
        sx={{
          position: 'absolute',
          fontSize: `${16 + (i % 5) * 6}px`,
          opacity: 0,
          left: `${(i / 15) * 100}%`,
          bottom: '-5%',
          animation: `floatUp ${4 + (i % 5) * 1.5}s ease-in-out ${i * 0.3}s infinite`,
          '@keyframes floatUp': {
            '0%': { opacity: 0, transform: 'translateY(0) scale(0.5) rotate(0deg)' },
            '15%': { opacity: 0.8 },
            '85%': { opacity: 0.6 },
            '100%': { opacity: 0, transform: 'translateY(-110vh) scale(1.1) rotate(20deg)' },
          },
          userSelect: 'none',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      >
        {emojis[i % emojis.length]}
      </Box>
    );
  });

  const pulseRings = [...Array(5)].map((_, i) => (
    <Box
      key={i}
      sx={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        width: '10px',
        height: '10px',
        border: '2px solid #ff0a54',
        borderRadius: '50%',
        transform: 'translate(-50%, -50%)',
        opacity: 0,
        animation: `pulseExpand 2.5s ease-out ${i * 0.5}s infinite`,
        '@keyframes pulseExpand': {
          '0%': { width: '10px', height: '10px', opacity: 0.7, borderWidth: '3px', borderColor: '#ff0a54' },
          '50%': { borderColor: '#ff477e' },
          '100%': { width: '800px', height: '800px', opacity: 0, borderWidth: '1px', borderColor: '#fbb1bd' },
        },
        pointerEvents: 'none',
        zIndex: 0,
      }}
    />
  ));

  return (
    <Box
      sx={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        // Animated gradient background
        background: 'linear-gradient(-45deg, #ff0a54, #ff477e, #c084fc, #ff7096, #ff85a1, #1a0a2e, #ff0a54)',
        backgroundSize: '400% 400%',
        animation: `gradientShift 8s ease infinite${shaking ? ', epicShake 0.5s ease-out' : ''}`,
        '@keyframes gradientShift': {
          '0%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
          '100%': { backgroundPosition: '0% 50%' },
        },
        '@keyframes epicShake': {
          '0%, 100%': { transform: 'translate(0, 0) rotate(0deg)' },
          '10%': { transform: 'translate(-5px, -3px) rotate(-0.5deg)' },
          '20%': { transform: 'translate(5px, 3px) rotate(0.5deg)' },
          '30%': { transform: 'translate(-4px, 4px) rotate(-0.3deg)' },
          '40%': { transform: 'translate(4px, -4px) rotate(0.3deg)' },
          '50%': { transform: 'translate(-3px, 2px) rotate(-0.2deg)' },
          '60%': { transform: 'translate(3px, -2px) rotate(0.2deg)' },
          '70%': { transform: 'translate(-2px, 3px) rotate(-0.1deg)' },
          '80%': { transform: 'translate(2px, -3px) rotate(0.1deg)' },
          '90%': { transform: 'translate(-1px, -1px) rotate(0deg)' },
        },
        zIndex: 10,
      }}
    >
      {/* White/pink flash overlay */}
      {flashing && (
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(circle, rgba(255,255,255,0.9), rgba(255,105,180,0.6))',
            animation: 'flashBang 0.6s ease-out forwards',
            '@keyframes flashBang': {
              '0%': { opacity: 0.9 },
              '100%': { opacity: 0 },
            },
            zIndex: 50,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Sparkle rain canvas */}
      <canvas
        ref={sparkleCanvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />

      {/* Pulse rings */}
      {pulseRings}

      {/* Floating hearts */}
      {floatingHearts}

      {/* Giant pulsing heart background */}
      <Box
        sx={{
          position: 'absolute',
          fontSize: { xs: '150px', sm: '220px', md: '300px' },
          opacity: 0.12,
          animation: 'megaPulse 1.5s ease-in-out infinite',
          '@keyframes megaPulse': {
            '0%, 100%': { transform: 'scale(1)', opacity: 0.12 },
            '50%': { transform: 'scale(1.25)', opacity: 0.22 },
          },
          userSelect: 'none',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      >
        ❤️
      </Box>

      {/* Main title — neon glow */}
      <Typography
        variant="h1"
        sx={{
          color: '#fff',
          fontWeight: 'bold',
          textShadow: `
            0 0 7px #fff,
            0 0 10px #fff,
            0 0 21px #fff,
            0 0 42px #ff0a54,
            0 0 82px #ff0a54,
            0 0 92px #ff0a54,
            0 0 102px #ff0a54,
            0 0 151px #ff0a54
          `,
          mb: 1,
          fontSize: { xs: '2.2rem', sm: '3.5rem', md: '5rem' },
          animation: 'titleZoom 1.2s cubic-bezier(0.34, 1.56, 0.64, 1), neonPulse 2s ease-in-out 1.2s infinite alternate',
          '@keyframes titleZoom': {
            '0%': { transform: 'scale(0)', opacity: 0 },
            '60%': { transform: 'scale(1.15)' },
            '100%': { transform: 'scale(1)', opacity: 1 },
          },
          '@keyframes neonPulse': {
            '0%': {
              textShadow: '0 0 7px #fff, 0 0 10px #fff, 0 0 21px #fff, 0 0 42px #ff0a54, 0 0 82px #ff0a54, 0 0 92px #ff0a54, 0 0 102px #ff0a54, 0 0 151px #ff0a54',
            },
            '100%': {
              textShadow: '0 0 4px #fff, 0 0 7px #fff, 0 0 14px #fff, 0 0 28px #ff477e, 0 0 55px #ff477e, 0 0 62px #ff477e, 0 0 70px #ff477e, 0 0 100px #ff477e',
            },
          },
          zIndex: 5,
        }}
      >
        {leftName}{' '}
        <Box
          component="span"
          sx={{
            display: 'inline-block',
            animation: 'heartBeat 0.6s ease-in-out infinite',
            '@keyframes heartBeat': {
              '0%, 100%': { transform: 'scale(1)' },
              '15%': { transform: 'scale(1.4)' },
              '30%': { transform: 'scale(1)' },
              '45%': { transform: 'scale(1.25)' },
              '60%': { transform: 'scale(1)' },
            },
            filter: 'drop-shadow(0 0 20px rgba(255, 20, 68, 0.9))',
          }}
        >
          ❤️
        </Box>{' '}
        {rightName}
      </Typography>

      {/* Typewriter line 1 */}
      <Typography
        sx={{
          color: '#ffb6c1',
          fontSize: { xs: '1rem', sm: '1.4rem', md: '1.8rem' },
          fontStyle: 'italic',
          minHeight: '2em',
          textShadow: '0 0 10px rgba(255, 182, 193, 0.6)',
          zIndex: 5,
          '&::after': line1 && line1.length < 25 ? {
            content: '"│"',
            animation: 'cursorBlink 0.7s step-end infinite',
            '@keyframes cursorBlink': {
              '0%, 100%': { opacity: 1 },
              '50%': { opacity: 0 },
            },
            color: '#ff0a54',
          } : {},
        }}
      >
        {line1}
      </Typography>

      {/* Typewriter line 2 */}
      <Typography
        sx={{
          color: '#fff',
          fontSize: { xs: '1.1rem', sm: '1.5rem', md: '2rem' },
          fontWeight: 'bold',
          minHeight: '2em',
          textShadow: '0 0 15px rgba(255, 105, 180, 0.7)',
          mb: 3,
          zIndex: 5,
          '&::after': line2 && line2.length < (leftName.length + rightName.length + 25) ? {
            content: '"│"',
            animation: 'cursorBlink 0.7s step-end infinite',
            color: '#ff0a54',
          } : {},
        }}
      >
        {line2}
      </Typography>

      {/* Restart button — appears after the show */}
      {showButton && (
        <Box
          sx={{
            display: 'flex',
            gap: 3,
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: 'center',
            animation: 'buttonPop 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
            '@keyframes buttonPop': {
              '0%': { transform: 'scale(0)', opacity: 0 },
              '100%': { transform: 'scale(1)', opacity: 1 },
            },
            zIndex: 5,
          }}
        >
          <Button
            variant="contained"
            size="large"
            onClick={onRestart}
            sx={{
              backgroundColor: '#ff1744',
              color: '#fff',
              fontWeight: 'bold',
              fontSize: '1.1rem',
              px: 5,
              py: 1.8,
              borderRadius: 4,
              boxShadow: '0 0 40px rgba(255, 23, 68, 0.6)',
              '&:hover': {
                backgroundColor: '#ff006e',
                transform: 'scale(1.08)',
                boxShadow: '0 0 50px rgba(255, 23, 68, 0.8)',
              },
              transition: 'all 0.3s ease',
            }}
          >
            Play Again 💘
          </Button>
          <Button
            variant="outlined"
            size="large"
            onClick={onNewNames}
            sx={{
              borderColor: '#ff69b4',
              color: '#fff',
              fontWeight: 'bold',
              fontSize: '1.1rem',
              px: 5,
              py: 1.8,
              borderRadius: 4,
              '&:hover': {
                borderColor: '#ff1744',
                backgroundColor: 'rgba(255, 23, 68, 0.15)',
                transform: 'scale(1.08)',
              },
              transition: 'all 0.3s ease',
            }}
          >
            New Names ✏️
          </Button>
        </Box>
      )}
    </Box>
  );
}
