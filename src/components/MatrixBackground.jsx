import { useEffect, useRef } from 'react';

const MatrixBackground = () => {
  const canvasRef = useRef(null);
  const intervalRef = useRef(null);
  const rainDropsRef = useRef([]);

  // Karakter yang akan digunakan dalam efek hujan digital
  const katakana = 'アァカサタナハマヤャラワガザダバパイィキシチニヒミリヰギジヂビピウゥクスツヌフムユュルグズブプエェケセテネヘメレヱゲゼデベペオォコソトノホモヨョロヲゴゾドボポヴッン';
  const latin = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const nums = '0123456789';
  const alphabet = katakana + latin + nums;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const fontSize = 16;

    // Mengatur ukuran canvas agar memenuhi seluruh layar
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      
      const columns = Math.floor(canvas.width / fontSize);
      
      // Reset rainDrops array
      rainDropsRef.current = [];
      for (let x = 0; x < columns; x++) {
        // Memberi posisi awal acak agar tidak semua mulai dari atas
        rainDropsRef.current[x] = Math.floor(Math.random() * canvas.height / fontSize);
      }
    };

    // Initialize canvas
    resizeCanvas();

    // Fungsi untuk menggambar efek hujan
    const draw = () => {
      // Latar belakang semi-transparan untuk menciptakan efek jejak (fade)
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#00ff41'; // Warna teks hijau
      ctx.font = fontSize + 'px monospace';

      // Loop melalui setiap kolom
      for (let i = 0; i < rainDropsRef.current.length; i++) {
        // Pilih karakter acak dari alphabet
        const text = alphabet.charAt(Math.floor(Math.random() * alphabet.length));
        
        // Gambar karakter di posisi x, y
        const xPos = i * fontSize;
        const yPos = rainDropsRef.current[i] * fontSize;
        ctx.fillText(text, xPos, yPos);

        // Kirim tetesan kembali ke atas secara acak setelah melewati layar
        if (yPos > canvas.height && Math.random() > 0.975) {
          rainDropsRef.current[i] = 0;
        }
        
        // Pindahkan tetesan ke bawah
        rainDropsRef.current[i]++;
      }
    };

    // Menjalankan fungsi draw setiap 33ms untuk menciptakan animasi
    intervalRef.current = setInterval(draw, 33);

    // Resize handler
    const handleResize = () => {
      resizeCanvas();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      window.removeEventListener('resize', handleResize);
    };
  }, [alphabet]);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {/* Canvas matrix rain */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full block"
        style={{ background: '#000' }}
      />
    </div>
  );
};

export default MatrixBackground;
