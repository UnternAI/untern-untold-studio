// A hanging lamp. The same light and time always give the same picture.
export function lamp(g, light, t) {
  g.canvas.width = g.canvas.height = 720;
  g.fillStyle = "#16211f";
  g.fillRect(0, 0, 720, 720);
  g.translate(360, 40);
  g.rotate(Math.sin(t * Math.PI * 2) * 0.12);
  g.fillStyle = `rgba(255, 214, 130, ${light * 0.5})`;
  g.beginPath();
  g.moveTo(-60, 300);
  g.lineTo(-260, 660);
  g.lineTo(260, 660);
  g.lineTo(60, 300);
  g.fill();
  g.fillStyle = "#b8c4bd";
  g.fillRect(-3, 0, 6, 220);
  g.fillRect(-70, 220, 140, 80);
}
