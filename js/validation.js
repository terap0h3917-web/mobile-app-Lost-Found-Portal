/**
 * validation.js
 * ระบบตรวจสอบความถูกต้องของแบบฟอร์ม (Form Validation Engine)
 * อ้างอิงตาม Requirements.md (NFR-02, NFR-04) และ DESIGN.md
 */

const Validator = {
  /**
   * ล้างข้อความแจ้งเตือนความผิดพลาดทั้งหมดในฟอร์ม
   */
  clearErrors(formElement) {
    if (!formElement) return;
    const errorMessages = formElement.querySelectorAll('.form-error-message');
    errorMessages.forEach(el => el.remove());

    const invalidInputs = formElement.querySelectorAll('.is-invalid');
    invalidInputs.forEach(input => input.classList.remove('is-invalid'));
  },

  /**
   * แสดงข้อความแจ้งเตือนข้อผิดพลาดใต้ช่องข้อมูล
   */
  showError(inputElement, message) {
    if (!inputElement) return;

    inputElement.classList.add('is-invalid');

    // ตรวจสอบว่ามี error element เดิมอยู่แล้วหรือไม่
    const parent = inputElement.closest('.form-group') || inputElement.parentElement;
    let errorEl = parent.querySelector('.form-error-message');

    if (!errorEl) {
      errorEl = document.createElement('div');
      errorEl.className = 'form-error-message';
      errorEl.setAttribute('role', 'alert');
      parent.appendChild(errorEl);
    }

    errorEl.innerHTML = `
      <svg class="icon-inline" viewBox="0 0 20 20" fill="currentColor" width="14" height="14">
        <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/>
      </svg>
      <span>${message}</span>
    `;
  },

  /**
   * ตรวจสอบความถูกต้องของแบบฟอร์มแจ้งของหาย / แจ้งพบของ
   */
  validateReportForm(formElement) {
    this.clearErrors(formElement);
    let isValid = true;

    // 1. ตรวจสอบชื่อสิ่งของ
    const titleInput = formElement.querySelector('[name="title"]');
    if (titleInput) {
      const val = titleInput.value.trim();
      if (!val) {
        this.showError(titleInput, 'กรุณากรอกชื่อสิ่งของ');
        isValid = false;
      } else if (val.length < 3) {
        this.showError(titleInput, 'ชื่อสิ่งของต้องมีความยาวอย่างน้อย 3 ตัวอักษร');
        isValid = false;
      }
    }

    // 2. ตรวจสอบประเภทสิ่งของ
    const categorySelect = formElement.querySelector('[name="category"]');
    if (categorySelect) {
      if (!categorySelect.value || categorySelect.value === '') {
        this.showError(categorySelect, 'กรุณาเลือกหมวดหมู่สิ่งของ');
        isValid = false;
      }
    }

    // 3. ตรวจสอบวันที่
    const dateInput = formElement.querySelector('[name="date"]');
    if (dateInput) {
      if (!dateInput.value) {
        this.showError(dateInput, 'กรุณาระบุวันที่');
        isValid = false;
      } else {
        const selectedDate = new Date(dateInput.value);
        const today = new Date();
        today.setHours(23, 59, 59, 999);
        if (selectedDate > today) {
          this.showError(dateInput, 'วันที่ไม่สามารถเป็นวันที่ในอนาคตได้');
          isValid = false;
        }
      }
    }

    // 4. ตรวจสอบสถานที่
    const locationInput = formElement.querySelector('[name="location"]');
    if (locationInput) {
      if (!locationInput.value || locationInput.value.trim() === '') {
        this.showError(locationInput, 'กรุณาระบุหรือเลือกสถานที่');
        isValid = false;
      }
    }

    // 5. ตรวจสอบข้อมูลติดต่อ (หากมีกรอก)
    const contactInput = formElement.querySelector('[name="reporterContact"]');
    if (contactInput && contactInput.value.trim()) {
      const val = contactInput.value.trim();
      // ยอมรับเบอร์โทร 9-10 หลัก หรืออีเมล
      const phoneRegex = /^[0-9\-\s+]{9,15}$/;
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!phoneRegex.test(val) && !emailRegex.test(val)) {
        this.showError(contactInput, 'กรุณากรอกเบอร์โทรศัพท์ (เช่น 081-234-5678) หรืออีเมลที่ถูกต้อง');
        isValid = false;
      }
    }

    // เลื่อนหน้าจอไปยังจุดที่พบข้อผิดพลาดช่องแรก
    if (!isValid) {
      const firstInvalid = formElement.querySelector('.is-invalid');
      if (firstInvalid) {
        firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
        firstInvalid.focus();
      }
    }

    return isValid;
  },

  /**
   * ตรวจสอบฟอร์มส่งคำขอติดต่อรับคืน (Claim Request Form)
   */
  validateClaimForm(formElement) {
    this.clearErrors(formElement);
    let isValid = true;

    const nameInput = formElement.querySelector('[name="requesterName"]');
    if (nameInput && !nameInput.value.trim()) {
      this.showError(nameInput, 'กรุณาระบุชื่อ-นามสกุลของคุณ');
      isValid = false;
    }

    const contactInput = formElement.querySelector('[name="contact"]');
    if (contactInput) {
      const val = contactInput.value.trim();
      if (!val) {
        this.showError(contactInput, 'กรุณาระบุเบอร์โทรศัพท์หรืออีเมลสำหรับติดต่อ');
        isValid = false;
      }
    }

    const proofInput = formElement.querySelector('[name="proofDetails"]');
    if (proofInput) {
      const val = proofInput.value.trim();
      if (!val) {
        this.showError(proofInput, 'กรุณาระบุรายละเอียดหรือหลักฐานเพื่อยืนยันความเป็นเจ้าของ');
        isValid = false;
      } else if (val.length < 10) {
        this.showError(proofInput, 'โปรดอธิบายรายละเอียดอย่างน้อย 10 ตัวอักษร เช่น สี จุดสังเกต หรือสิ่งที่อยู่ภายใน');
        isValid = false;
      }
    }

    return isValid;
  },

  /**
   * ตรวจสอบไฟล์รูปภาพ (File Type & File Size)
   */
  validateImageFile(file) {
    if (!file) return { valid: true };

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    const maxSizeBytes = 5 * 1024 * 1024; // 5 MB

    if (!allowedTypes.includes(file.type)) {
      return {
        valid: false,
        message: 'รองรับเฉพาะไฟล์รูปภาพนามสกุล .JPG, .PNG หรือ .WEBP เท่านั้น'
      };
    }

    if (file.size > maxSizeBytes) {
      return {
        valid: false,
        message: 'ขนาดไฟล์ภาพต้องไม่เกิน 5 MB (ไฟล์ปัจจุบันมีขนาด ' + (file.size / (1024 * 1024)).toFixed(2) + ' MB)'
      };
    }

    return { valid: true };
  }
};
