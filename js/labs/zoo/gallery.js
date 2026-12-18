// =====================================================================
// قسم «معرض الأنواع 3D»: كل نوع مذكور في المذكرة بمجسم مفصّل، وكل جزء قابل للضغط باسمه ووظيفته
// قسم استكشافي حر (بلا درجة) حتى لا يتغير حساب تقدم الطالب في الأنشطة الأصلية
// =====================================================================
import { h } from '../../core/ui.js';
import { createExplorer } from '../../core/explorer.js';

export function speciesSection({ id = 'species', title = 'معرض الأنواع 3D', icon = 'layers', intro, models, info }) {
  return {
    id, title, icon, intro,
    mount(el, ctx) {
      const host = h('div'); el.append(host);
      const ex = createExplorer(host, {
        accent: ctx.lab.color, info, models,
        hint: 'اختر الكائن من الأعلى • اضغط على أي جزء لتعرف اسمه ووظيفته • «مقطع» يكشف الداخل',
      });
      return () => ex.dispose();
    },
  };
}
