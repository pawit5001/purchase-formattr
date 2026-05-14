import './style.css';

const sampleInput = `Open Coil Spring 0.012\t4\tม้วน
Closed Spring 0.012\t4\tม้้วน
น้ำยาฟอกฟันคลีนิค\t20\tชุด
โน้ตบุค\t5\tเครื่อง
น้ำดื่ม\t300\tแพ็ค
น้ำยาซักผ้า\t30\tแกลลอน
น้ำยาเช็ดฆ่าเชื้อพื้นผิว\t3\tแกลลอน`;

const app = document.querySelector('#app');

app.innerHTML = `
  <main class="shell">
    <section class="panel hero">
      <p class="eyebrow">ตัวช่วยจัดรูปแบบรายการสินค้า</p>
      <h1>แปลงข้อมูลให้เป็น <span>ชื่อสินค้า-จำนวน-หน่วย</span></h1>
      <p class="intro">วางข้อมูลรายการสินค้า แล้วระบบจะจัดรูปแบบผลลัพธ์ให้พร้อมคัดลอกทันที</p>
    </section>

    <section class="workspace">
      <label class="panel input-panel">
        <div class="section-head">
          <h2>ข้อมูลนำเข้า</h2>
          <div class="action-group">
            <button id="fill-sample" type="button" class="ghost">โหลดตัวอย่าง</button>
            <button id="clear-all" type="button" class="ghost ghost-danger">ล้างทั้งหมด</button>
          </div>
        </div>
        <textarea id="source" spellcheck="false" placeholder="วางข้อมูล 1 รายการต่อ 1 บรรทัด&#10;เช่น น้ำยาเช็ดฆ่าเชื้อพื้นผิว 3 แกลลอน"></textarea>
      </label>

      <section class="panel output-panel">
        <div class="section-head">
          <h2>ผลลัพธ์</h2>
          <button id="copy-output" type="button" class="ghost">คัดลอกผลลัพธ์</button>
        </div>
        <pre id="result" class="result"></pre>
        <p id="status" class="status">พร้อมใช้งาน</p>
      </section>
    </section>

    <div id="confirm-modal" class="modal" aria-hidden="true">
      <div class="modal-backdrop" data-close-modal="true"></div>
      <section class="modal-card" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
        <h2 id="confirm-title">ยืนยันการล้างข้อมูล</h2>
        <p class="modal-copy">ข้อมูลที่พิมพ์ไว้และผลลัพธ์ทั้งหมดจะถูกลบ ต้องการล้างทั้งหมดหรือไม่</p>
        <div class="modal-actions">
          <button id="cancel-clear" type="button" class="ghost">ยกเลิก</button>
          <button id="confirm-clear" type="button" class="ghost ghost-danger">ล้างข้อมูล</button>
        </div>
      </section>
    </div>
  </main>
`;

const source = document.querySelector('#source');
const result = document.querySelector('#result');
const status = document.querySelector('#status');
const fillSample = document.querySelector('#fill-sample');
const clearAll = document.querySelector('#clear-all');
const copyOutput = document.querySelector('#copy-output');
const confirmModal = document.querySelector('#confirm-modal');
const cancelClear = document.querySelector('#cancel-clear');
const confirmClear = document.querySelector('#confirm-clear');

function openConfirmModal() {
  confirmModal.classList.add('is-open');
  confirmModal.setAttribute('aria-hidden', 'false');
  cancelClear.focus();
}

function closeConfirmModal() {
  confirmModal.classList.remove('is-open');
  confirmModal.setAttribute('aria-hidden', 'true');
  clearAll.focus();
}

function clearAllData() {
  source.value = '';
  updateOutput();
  status.textContent = 'ล้างข้อมูลทั้งหมดแล้ว';
}

function parseLine(line) {
  const parts = line.includes('\t')
    ? line
        .split('\t')
        .map((part) => part.trim())
        .filter(Boolean)
    : [];

  if (parts.length >= 3) {
    const [name, quantity, unit] = parts;
    return `${name}-${quantity}-${unit}`;
  }

  const match = line.match(/^(.*?)\s+(\d+(?:\.\d+)?)\s+(\S+)$/);

  if (!match) {
    return '';
  }

  const [, name, quantity, unit] = match;
  return `${name.trim()}-${quantity}-${unit.trim()}`;
}

function updateOutput() {
  const lines = source.value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const mapped = lines
    .map(parseLine)
    .filter(Boolean);

  result.textContent = mapped.join('\n');
  status.textContent = mapped.length
    ? 'สร้างผลลัพธ์แล้ว'
    : 'วางข้อมูลรายการสินค้าเพื่อสร้างผลลัพธ์';
}

async function copyResult() {
  const text = result.textContent;

  if (!text) {
    status.textContent = 'ยังไม่มีผลลัพธ์ให้คัดลอก';
    return;
  }

  try {
    await navigator.clipboard.writeText(text);
    status.textContent = 'คัดลอกผลลัพธ์ไปที่คลิปบอร์ดแล้ว';
  } catch {
    status.textContent = 'ไม่สามารถเข้าถึงคลิปบอร์ดได้ กรุณาคัดลอกจากกล่องผลลัพธ์';
  }
}

fillSample.addEventListener('click', () => {
  source.value = sampleInput;
  updateOutput();
});

clearAll.addEventListener('click', () => {
  if (!source.value.trim() && !result.textContent.trim()) {
    status.textContent = 'ไม่มีข้อมูลให้ล้าง';
    return;
  }

  openConfirmModal();
});

copyOutput.addEventListener('click', () => {
  void copyResult();
});

cancelClear.addEventListener('click', closeConfirmModal);

confirmClear.addEventListener('click', () => {
  clearAllData();
  closeConfirmModal();
});

confirmModal.addEventListener('click', (event) => {
  if (event.target instanceof HTMLElement && event.target.dataset.closeModal === 'true') {
    closeConfirmModal();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && confirmModal.classList.contains('is-open')) {
    closeConfirmModal();
  }
});

source.addEventListener('input', updateOutput);

updateOutput();