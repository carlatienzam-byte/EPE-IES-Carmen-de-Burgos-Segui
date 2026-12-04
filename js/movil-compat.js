/* ════════════════════════════════════════════════════════════════════
   Puente para la versión de MÓVIL / TABLET
   ────────────────────────────────────────────────────────────────────
   js/capitan.js se escribió para las gafas (versiones RM y VR). Aquí se
   define lo mínimo que necesita para funcionar en una pantalla táctil:
   · MR: dónde está la cabeza (la cámara) y en qué mundo estás (siempre
     el hub, porque cada mundo es otra página).
   · goWorld('#world_1'): cuando el capitán te pilla, vuelves al punto de
     inicio del hub (sin recargar la página).
   · En pantallas táctiles la pistola se dispara SOLO con el botón
     DISPARAR (tocar la escena sirve para mirar, no para disparar).
     En un ordenador: clic o tecla F, como en la versión VR.
   ════════════════════════════════════════════════════════════════════ */
(function () {
  if (window.MR) return;
  const camObj = () => { const c = document.querySelector('#camara'); return c && (c.getObject3D('camera') || c.object3D); };
  window.MR = {
    estado: 'movil',
    mundoActual: '#world_1',
    cabeza: function (out) {
      out = out || new THREE.Vector3(); const c = camObj();
      if (!c) return out.set(0, 1.6, 0);
      c.updateMatrixWorld(true); return c.getWorldPosition(out);
    },
    enXR: function () { const s = document.querySelector('a-scene'); return !!(s && s.renderer && s.renderer.xr.isPresenting); }
  };

  window.PISTOLA_SOLO_BOTON = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches) || ('ontouchstart' in window);

  // Volver al punto de inicio (lo usa el susto del capitán)
  window.goWorld = function (id) {
    const rig = document.querySelector('#rig'), cam = document.querySelector('#camara');
    if (rig) { rig.object3D.position.set(0, 0, 0); rig.object3D.rotation.set(0, 0, 0); }
    const lc = cam && cam.components['look-controls'];
    if (lc) { lc.yawObject.rotation.y = 0; lc.pitchObject.rotation.x = 0; }
    const s = document.querySelector('a-scene'); if (s) s.emit('mundo-cambiado', { mundo: id || '#world_1' });
  };

  /* Botón DISPARAR: aparece solo cuando llevas la pistola */
  document.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('btn-disparar');
    if (!btn) return;
    const disparar = () => {
      const p = document.querySelector('#pistola'), c = p && p.components['pistola-flores'];
      if (c && window.PISTOLA && PISTOLA.enMano) { c.disparar('boton'); btn.classList.add('fuego'); setTimeout(() => btn.classList.remove('fuego'), 120); }
    };
    btn.addEventListener('touchstart', (e) => { e.preventDefault(); disparar(); }, { passive: false });
    btn.addEventListener('click', disparar);
    let antes = false;
    setInterval(() => {
      const ahora = !!(window.PISTOLA && PISTOLA.enMano);
      if (ahora === antes) return;
      antes = ahora;
      btn.style.display = ahora ? 'flex' : 'none';
      if (ahora && typeof showToast === 'function')
        showToast(PISTOLA_SOLO_BOTON ? '🔫 ¡Pistola! Apunta con la mira y pulsa DISPARAR' : '🔫 ¡Pistola! Apunta y haz clic (o tecla F)');
    }, 200);
  });
})();
