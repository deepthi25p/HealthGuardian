import React, { useState } from 'react';
import type { HealthFormData } from '../types';
import { Button } from './Button';
import { Input } from './Input';
import { Select } from './Select';
import { GENDER_OPTIONS, LIFESTYLE_OPTIONS, DIET_OPTIONS, STRESS_OPTIONS, ICONS } from '../constants';

interface HealthReportFormProps {
  onSubmit: (data: HealthFormData) => void;
  isLoading: boolean;
}

const FormSection: React.FC<{icon: React.ReactNode, title: string, children: React.ReactNode}> = ({ icon, title, children }) => (
    <div className="space-y-6 pt-6 first:pt-0">
        <div className="flex items-center gap-3">
            {icon}
            <h3 className="text-lg font-semibold text-gray-700">{title}</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {children}
        </div>
    </div>
);


export const HealthReportForm: React.FC<HealthReportFormProps> = ({ onSubmit, isLoading }) => {
  const [formData, setFormData] = useState<HealthFormData>({
    age: '',
    gender: '',
    lifestyle: '',
    isSmoker: false,
    diet: '',
    sleepHours: '',
    stressLevel: '',
    symptoms: '',
    medicalHistory: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
        const { checked } = e.target as HTMLInputElement;
        setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
        setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData(prev => ({ ...prev, reportImage: e.target.files![0] }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-8 rounded-xl shadow-lg border border-gray-200">
      <div className="text-center">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-800">Create Your Health Profile</h2>
        <p className="mt-2 text-gray-600">Provide your details for a personalized AI-powered health analysis.</p>
      </div>

      <div className="mt-8 space-y-8 divide-y divide-gray-200">
        <FormSection icon={ICONS.formUser} title="Personal Details">
            <Input label="Age" id="age" name="age" type="number" value={formData.age} onChange={handleChange} required />
            <Select label="Gender" id="gender" name="gender" value={formData.gender} onChange={handleChange} options={GENDER_OPTIONS} required />
        </FormSection>

        <FormSection icon={ICONS.formLifestyle} title="Lifestyle & Habits">
            <div className="md:col-span-2">
                <Select label="Activity Level" id="lifestyle" name="lifestyle" value={formData.lifestyle} onChange={handleChange} options={LIFESTYLE_OPTIONS} required />
            </div>
            <Select label="Dietary Habits" id="diet" name="diet" value={formData.diet} onChange={handleChange} options={DIET_OPTIONS} required />
            <Input label="Average Sleep (hours per night)" id="sleepHours" name="sleepHours" type="number" step="0.5" value={formData.sleepHours} onChange={handleChange} required />
        </FormSection>

        <FormSection icon={ICONS.formHealth} title="Health Status">
            <Select label="Stress Level" id="stressLevel" name="stressLevel" value={formData.stressLevel} onChange={handleChange} options={STRESS_OPTIONS} required />
            <div className="flex items-center justify-center bg-gray-50 rounded-lg p-4">
                <div className="relative flex items-start">
                    <div className="flex h-6 items-center">
                        <input id="isSmoker" name="isSmoker" type="checkbox" checked={formData.isSmoker} onChange={handleChange} className="h-4 w-4 rounded border-gray-300 text-teal-600 focus:ring-teal-600" />
                    </div>
                    <div className="ml-3 text-sm leading-6">
                        <label htmlFor="isSmoker" className="font-medium text-gray-900">Are you a smoker?</label>
                    </div>
                </div>
            </div>
            <div className="md:col-span-2">
                <label htmlFor="symptoms" className="block text-sm font-medium leading-6 text-gray-700">Current Symptoms</label>
                <textarea id="symptoms" name="symptoms" rows={3} value={formData.symptoms} onChange={handleChange} className="mt-2 block w-full rounded-lg border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-teal-500 sm:text-sm sm:leading-6" placeholder="e.g., frequent headaches, fatigue..."></textarea>
            </div>
             <div className="md:col-span-2">
                <label htmlFor="medicalHistory" className="block text-sm font-medium leading-6 text-gray-700">Past Medical History</label>
                <textarea id="medicalHistory" name="medicalHistory" rows={3} value={formData.medicalHistory} onChange={handleChange} className="mt-2 block w-full rounded-lg border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-teal-500 sm:text-sm sm:leading-6" placeholder="e.g., allergies, past surgeries..."></textarea>
            </div>
            <div className="md:col-span-2">
                <label htmlFor="file-upload" className="block text-sm font-medium leading-6 text-gray-700 mb-2">Upload Existing Health Report (Optional)</label>
                <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-lg border-2 border-dashed border-gray-300 flex flex-col justify-center items-center p-6 hover:border-teal-400 transition-colors">
                    <svg className="mx-auto h-10 w-10 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>
                    <span className="mt-2 block text-sm font-semibold text-teal-600">
                      {formData.reportImage ? 'Change file' : 'Upload a file'}
                    </span>
                    <input id="file-upload" name="reportImage" type="file" className="sr-only" onChange={handleFileChange} accept="image/*,.pdf" />
                </label>
                {formData.reportImage && <p className="text-sm text-center text-gray-600 mt-2">Selected: {formData.reportImage.name}</p>}
            </div>
        </FormSection>
      </div>

      <div className="pt-8 mt-8 border-t border-gray-200">
          <Button type="submit" isLoading={isLoading} className="w-full">
            Generate My Health Report
          </Button>
        </div>

    </form>
  );
};