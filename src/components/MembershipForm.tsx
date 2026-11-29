import React, { useRef, useState } from 'react';
import SignatureCanvas from 'react-signature-canvas';
import html2pdf from 'html2pdf.js'; // PDF ለማውረድ

export const MembershipForm: React.FC = () => {
  const sigCanvas = useRef<SignatureCanvas>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const [stampImg, setStampImg] = useState<File | null>(null);

  const handleStampUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setStampImg(e.target.files[0]);
    }
  };

  const handleClearSignature = () => {
    sigCanvas.current?.clear();
  };

  const handleSubmitAndDownload = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 1. ፊርማውን ወደ ምስል መቀየር
    const signatureImage = sigCanvas.current?.getTrimmedCanvas().toDataURL('image/png');

    // 2. ሰነዱን ወደ PDF ቀይሮ ዳውንሎድ ማድረግ
    if (formRef.current) {
      const opt = {
        margin: 1,
        filename: 'Membership_Application.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' }
      };
      await html2pdf().set(opt).from(formRef.current).save();
    }

    // 3. ዳታውን ወደ Backend መላክ (FormData በመጠቀም ምስሎችን እና ጽሑፎችን በአንድ ላይ ለመላክ)
    const formData = new FormData();
    formData.append('companyName', (document.getElementById('companyName') as HTMLInputElement).value);
    formData.append('signature', signatureImage || '');
    if (stampImg) formData.append('stamp', stampImg);

    try {
      const response = await fetch('/api/memberAuth/register', {
        method: 'POST',
        body: formData,
      });
      if (response.ok) {
        alert('ማመልከቻዎ በተሳካ ሁኔታ ተልኳል። በአድሚን ሲረጋገጥ በኢሜይል እናሳውቆታለን።');
      }
    } catch (error) {
      console.error('Error submitting form:', error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-8 bg-white shadow-lg mt-10" ref={formRef}>
      <h2 className="text-3xl font-bold text-center mb-8 text-gray-800">የአባልነት ማመልከቻ ቅጽ</h2>
      <form onSubmit={handleSubmitAndDownload} className="space-y-6">
        
        {/* የድርጅት መረጃ */}
        <div>
          <label className="block text-sm font-medium text-gray-700">የድርጅቱ / የአሰሪው ስም</label>
          <input type="text" id="companyName" required className="mt-1 block w-full border border-gray-300 rounded-md p-2" />
        </div>

        {/* ዲጂታል ፊርማ */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">ዲጂታል ፊርማ</label>
          <div className="border-2 border-dashed border-gray-300 rounded-md">
            <SignatureCanvas 
              ref={sigCanvas}
              canvasProps={{ className: 'w-full h-40' }}
            />
          </div>
          <button type="button" onClick={handleClearSignature} className="mt-2 text-sm text-red-600">ፊርማውን አጥፋ</button>
        </div>

        {/* ማህተም */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">የድርጅቱ ማህተም ያስገቡ (Image)</label>
          <input type="file" accept="image/*" onChange={handleStampUpload} className="mt-1 block w-full" />
        </div>

        <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-md font-bold hover:bg-blue-700">
          ማመልከቻውን ላክ እና PDF አውርድ
        </button>
      </form>
    </div>
  );
};