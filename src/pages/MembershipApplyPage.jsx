// src/pages/MembershipApplyPage.jsx
import React, { useState, useRef } from 'react';

export default function MembershipApplyPage() {
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);

  const [formData, setFormData] = useState({
    organization_name_am: '',
    organization_name_en: '',
    applicant_type: 'COMPANY',
    transport_sector: 'DRY_FREIGHT',
    tin_number: '',
    license_number: '',
    established_year: '',
    region: 'አዲስ አበባ',
    city: '',
    sub_city: '',
    woreda: '',
    house_number: '',
    phone_primary: '',
    phone_secondary: '',
    email: '',
    vehicle_count: 1,
    driver_count: 1,
    employee_count: 1,
    representative_name: '',
    representative_position: 'ዋና ሥራ አስኪያጅ',
    representative_phone: '',
    board_members: [
      { fullName: '', role: 'ሰብሳቢ / ሥራ አስኪያጅ', phone: '' },
    ],
    signature_data: '',
    stamp_data: '',
  });

  // Digital Signature Canvas Refs
  const sigCanvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // የዲጂታል ፊርማ መፈረሚያ ተግባራት
  const startDrawing = (e) => {
    const canvas = sigCanvasRef.current;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;

    ctx.strokeStyle = '#0f2942';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
    setIsDrawing(true);
  };

  const draw = (e) => {
    if (!isDrawing) return;
    e.preventDefault();
    const canvas = sigCanvasRef.current;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;

    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();
  };

  const endDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const canvas = sigCanvasRef.current;
    setFormData((prev) => ({ ...prev, signature_data: canvas.toDataURL('image/png') }));
  };

  const clearSignature = () => {
    const canvas = sigCanvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setFormData((prev) => ({ ...prev, signature_data: '' }));
  };