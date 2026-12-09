/** หน้าจอของแอป (S1 ถึง S6 และแผ่นย้ายเงิน) ที่เปิดตรงด้วยลิงก์ hash ได้ */
export type Route =
  | { name: 'home' }
  | { name: 'boxForm'; boxId?: number } // S2 สร้าง (ไม่มี boxId) หรือแก้ไข
  | { name: 'detail'; boxId: number } // S3
  | { name: 'record'; boxId?: number } // S4 บันทึกรายการ
  | { name: 'entryEdit'; entryId: number } // S4 แก้ไขรายการ
  | { name: 'move' } // S5 เปิดทับหน้าแรก
  | { name: 'data' }; // S6

/** #home #new #edit-N #detail-N #record #record-N #entry-N #move #data */
export function parseHash(hash: string): Route {
  const h = hash.replace(/^#/, '');
  const id = (prefix: string): number | null => {
    const m = new RegExp(`^${prefix}-(\\d+)$`).exec(h);
    return m ? Number(m[1]) : null;
  };
  if (h === 'new') return { name: 'boxForm' };
  if (h === 'data') return { name: 'data' };
  if (h === 'record') return { name: 'record' };
  if (h === 'move') return { name: 'move' };
  const edit = id('edit');
  if (edit !== null) return { name: 'boxForm', boxId: edit };
  const detail = id('detail');
  if (detail !== null) return { name: 'detail', boxId: detail };
  const record = id('record');
  if (record !== null) return { name: 'record', boxId: record };
  const entry = id('entry');
  if (entry !== null) return { name: 'entryEdit', entryId: entry };
  return { name: 'home' };
}

export function routeToHash(route: Route): string {
  switch (route.name) {
    case 'home':
      return '#home';
    case 'boxForm':
      return route.boxId === undefined ? '#new' : `#edit-${route.boxId}`;
    case 'detail':
      return `#detail-${route.boxId}`;
    case 'record':
      return route.boxId === undefined ? '#record' : `#record-${route.boxId}`;
    case 'entryEdit':
      return `#entry-${route.entryId}`;
    case 'move':
      return '#move';
    case 'data':
      return '#data';
  }
}

export type Navigate = (route: Route) => void;
