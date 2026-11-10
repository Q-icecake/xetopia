/** Presentation only: adapters derive previews from copies; this controller never owns answers. */
export function createSceneGuidance(dialog, {theme, saved, selector, preview}) {
  const abort = new AbortController();
  let open = saved?.open !== false, inspect = saved?.inspect === true;
  let spec = null, card = null, svg = null, current = null, marks = [], additions = [], frame = 0, disposed = false;
  const on = (node, name, fn, capture = false) => node.addEventListener(name, fn, {signal:abort.signal, capture});
  dialog.classList.add('scene-puzzle'); dialog.dataset.sceneTheme = theme;
  const candidate = node => node instanceof Element ? node.closest(selector) : null;
  const enabled = node => node && dialog.contains(node) && !node.matches(':disabled,[aria-disabled="true"]') && spec?.enabled !== false;
  const cleanup = () => {
    for (const [el, name] of marks) el.classList.remove(name);
    for (const el of additions) el.remove();
    marks = []; additions = [];
  };
  const mark = (el, kind) => {if (el) {const name = 'scene-'+kind; el.classList.add(name); marks.push([el,name]);}};
  function position() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      if (disposed || !card?.isConnected || !svg?.isConnected) return;
      const target = current?.target ?? spec?.target, area = spec?.area;
      if (!open || !target?.isConnected || !area) {svg.style.display='none';return;}
      const a = area.getBoundingClientRect(), b = card.getBoundingClientRect(), t = target.getBoundingClientRect();
      const mobile = b.top >= t.bottom || b.bottom <= t.top;
      const sx = (mobile ? b.left + Math.min(b.width/2,70) : b.left)-a.left;
      const sy = (mobile ? b.top : b.top + Math.min(b.height/2,55))-a.top;
      const tx = t.left + t.width/2-a.left, ty = t.top+t.height/2-a.top;
      svg.style.display=''; svg.setAttribute('viewBox',`0 0 ${a.width} ${a.height}`);
      const d = mobile ? `M ${sx} ${sy} C ${sx} ${ty}, ${tx} ${sy}, ${tx} ${ty}` : `M ${sx} ${sy} C ${sx-34} ${sy}, ${tx+34} ${ty}, ${tx} ${ty}`;
      svg.querySelector('path').setAttribute('d',d);
      svg.querySelector('circle').setAttribute('cx',tx);svg.querySelector('circle').setAttribute('cy',ty);
    });
  }
  function paint() {
    if (!card || !spec) return;
    cleanup(); const view = current ?? spec;
    card.classList.toggle('scene-collapsed',!open);
    card.classList.toggle('scene-is-preview',!!current);
    dialog.classList.toggle('scene-previewing',!!current);
    card.querySelector('[data-scene-title]').textContent=current?'누르기 전 미리보기':view.title;
    card.querySelector('[data-scene-text]').textContent=view.text;
    const toggle=card.querySelector('[data-scene="guide"]'); toggle.textContent=open?'안내 접기':'안내 펼치기';toggle.setAttribute('aria-expanded',String(open));
    const mode=card.querySelector('[data-scene="inspect"]');mode.textContent=inspect?'미리보기 모드 · 켜짐':'미리보기 모드';mode.setAttribute('aria-pressed',String(inspect));
    card.querySelector('.scene-preview-key').textContent=inspect?'눌러서 살펴보기 · 모드를 끄면 실제로 입력해요.':current?'점선은 예상 변화 · 클릭하면 적용해요.':'가리키거나 Tab으로 살펴보고, 누르면 적용해요.';
    dialog.dataset.sceneInspect=String(inspect);
    if(open)mark(view.target,'target');
    if(current) {
      for(const item of current.marks??[])mark(item.el,'preview-'+(item.kind??'add'));
      for(const item of current.annotations??[])if(item.el){const label=document.createElement('span');label.className='scene-projection';label.textContent=item.text;label.setAttribute('aria-hidden','true');item.el.append(label);additions.push(label);}
    }
    position();
  }
  const show = node => {if(!enabled(node))return;const result=preview(node);if(result){current={...result,target:result.target??node};paint();}};
  const clear = () => {current=null;paint();};
  on(dialog,'pointerover',e=>{if(e.pointerType!=='touch'){const node=candidate(e.target);if(node&&!node.contains(e.relatedTarget))show(node);}});
  on(dialog,'pointerout',e=>{const node=candidate(e.target);if(node&&!node.contains(e.relatedTarget))clear();});
  on(dialog,'focusin',e=>{const node=candidate(e.target);if(node)show(node);});
  on(dialog,'focusout',e=>{const node=candidate(e.target);if(node&&!node.contains(e.relatedTarget))clear();});
  on(dialog,'click',e=>{
    const control=e.target.closest('[data-scene]');
    if(control){e.preventDefault();e.stopImmediatePropagation();if(control.dataset.scene==='guide')open=!open;else {inspect=!inspect;current=null;}paint();return;}
    const node=candidate(e.target);
    if(inspect&&enabled(node)&&preview(node)){e.preventDefault();e.stopImmediatePropagation();show(node);}
  },true);
  on(dialog,'keydown',e=>{
    if(inspect&&enabled(candidate(e.target))&&['Enter',' ','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();show(candidate(e.target));}
  },true);
  const suspend=()=>{dialog.classList.add('scene-inactive');clear();};
  on(window,'blur',suspend);on(window,'focus',()=>dialog.classList.remove('scene-inactive'));
  on(document,'visibilitychange',()=>{if(document.hidden)suspend();else dialog.classList.remove('scene-inactive');});
  on(dialog,'scroll',position,true);on(window,'resize',position);
  const observer=new ResizeObserver(position);observer.observe(dialog);
  return {
    update(next) {
      if(disposed)return;cleanup();card?.remove();svg?.remove();current=null;spec=next;
      if(!next?.host)return;
      card=document.createElement('section');card.className='scene-callout';card.setAttribute('aria-label','대상 옆 행동 안내');
      card.innerHTML='<div class="scene-callout-heading"><i class="scene-x" aria-hidden="true">×</i><b data-scene-title></b></div><p data-scene-text role="status" aria-live="polite"></p><p class="scene-preview-key"></p><div class="scene-tools"><button type="button" data-scene="guide"></button><button type="button" data-scene="inspect"></button></div>';
      next.host.prepend(card);
      svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.classList.add('scene-trail');svg.setAttribute('aria-hidden','true');svg.innerHTML='<path fill="none"/><circle r="5"/>';
      next.area.classList.add('scene-area');next.area.append(svg);paint();
    },
    refresh:position,
    inspecting:()=>inspect,
    getSnapshot:()=>({open,inspect}),
    clear,
    destroy(){if(disposed)return;disposed=true;abort.abort();observer.disconnect();cancelAnimationFrame(frame);cleanup();card?.remove();svg?.remove();dialog.classList.remove('scene-puzzle','scene-previewing');},
  };
}
