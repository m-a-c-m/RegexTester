import RegexTester from "../../components/RegexTester";

const card = {
  background: "var(--color-surface)",
  borderRadius: "1rem",
  border: "1px solid var(--color-border)",
  padding: "1.5rem",
  marginBottom: "2rem",
};

const section = { marginBottom: "2rem" };
const h2 = { fontSize: "1.25rem", fontWeight: "bold" as const, color: "var(--color-text)", marginBottom: "1rem" };
const muted = { color: "var(--color-text-muted)", fontSize: "0.9rem", lineHeight: "1.6" };
const li = { color: "var(--color-text-muted)", fontSize: "0.9rem", lineHeight: "1.8" };

export default function Home() {
  return (
    <main style={{ minHeight: "100vh", padding: "2rem 1rem", maxWidth: "900px", margin: "0 auto" }}>
      <header style={{ textAlign: "center", marginBottom: "2rem" }}>
        <h1 style={{ fontSize: "2rem", fontWeight: "bold", color: "var(--color-text)", marginBottom: "0.5rem" }}>
          Regex Tester
        </h1>
        <p style={muted}>
          Prueba expresiones regulares en tiempo real con resaltado de coincidencias, grupos de captura y referencia rápida de patrones.
        </p>
      </header>

      <div style={card}>
        <RegexTester />
      </div>

      <div style={card}>
        <div style={section}>
          <h2 style={h2}>Cómo usar / How to use</h2>
          <ol style={{ paddingLeft: "1.5rem" }}>
            <li style={li}><strong>Escribe tu expresión regular</strong> — Introduce el patrón en el campo superior. Puedes elegir uno de los patrones de la referencia rápida.</li>
            <li style={li}><strong>Activa los flags</strong> — Pulsa g, i, m, s o u para activar o desactivar cada flag. El flag g (global) está activo por defecto.</li>
            <li style={li}><strong>Pega el texto de prueba</strong> — Las coincidencias se resaltan en amarillo directamente en el texto en tiempo real.</li>
            <li style={li}><strong>Analiza los grupos</strong> — En la lista de coincidencias verás el texto completo, posición, longitud y grupos de captura.</li>
          </ol>
        </div>

        <div style={section}>
          <h2 style={h2}>FAQ</h2>
          <p style={{ ...muted, fontWeight: "bold", marginBottom: "0.25rem" }}>¿Qué es una expresión regular?</p>
          <p style={{ ...muted, marginBottom: "1rem" }}>Un patrón de búsqueda compuesto por caracteres y metacaracteres. Por ejemplo, <code>\d+</code> busca uno o más dígitos.</p>

          <p style={{ ...muted, fontWeight: "bold", marginBottom: "0.25rem" }}>¿Diferencia entre flags g e i?</p>
          <p style={{ ...muted, marginBottom: "1rem" }}>El flag g encuentra todas las ocurrencias (no solo la primera). El flag i ignora mayúsculas/minúsculas.</p>

          <p style={{ ...muted, fontWeight: "bold", marginBottom: "0.25rem" }}>¿Para qué sirven los grupos de captura?</p>
          <p style={{ ...muted, marginBottom: "1rem" }}>Los grupos () permiten extraer partes específicas de una coincidencia. Con <code>(\d{4})-(\d{2})-(\d{2})</code> capturas año, mes y día por separado.</p>

          <p style={{ ...muted, fontWeight: "bold", marginBottom: "0.25rem" }}>¿Hay límite de texto?</p>
          <p style={{ ...muted, marginBottom: "1rem" }}>Sí, 50.000 caracteres para evitar expresiones con retroceso catastrófico que congelen el navegador.</p>

          <p style={{ ...muted, fontWeight: "bold", marginBottom: "0.25rem" }}>¿Se envían mis datos a algún servidor?</p>
          <p style={muted}>No. Todo ocurre en tu navegador con el motor regex de JavaScript. Ningún dato sale de tu dispositivo.</p>
        </div>

        <div>
          <h2 style={h2}>📦 Embed on your website</h2>
          <pre style={{ background: "#0a0a0f", borderRadius: "0.5rem", padding: "1rem", fontSize: "0.75rem", color: "var(--color-text-muted)", overflowX: "auto" }}>
{`<iframe
  src="https://miguelacm.es/embed/regex-tester"
  width="100%"
  height="700"
  style="border:none;border-radius:12px;"
  title="Regex Tester — miguelacm.es"
  loading="lazy"
></iframe>`}
          </pre>
        </div>
      </div>
    </main>
  );
}
