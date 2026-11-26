import React, { useState } from 'react';
import { UserProfile } from '../types/health';
import { healthApi } from '../services/api';
import { Check, Camera, ArrowLeft } from 'lucide-react';

interface ProfilePageProps {
  profile: UserProfile;
  onUpdateProfile: (updated: UserProfile) => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  profile,
  onUpdateProfile,
}) => {
  const [formData, setFormData] = useState<UserProfile>(profile);
  const [isSaved, setIsSaved] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(formData);
    await healthApi.updateProfile(formData);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-4 sm:py-8 space-y-6 sm:space-y-8">
      {/* Mobile Top Header */}
      <div className="flex md:hidden items-center justify-between">
        <h1 className="text-xl font-extrabold text-[#111827] tracking-tight">
          Profile
        </h1>
      </div>

      {/* Desktop Header */}
      <div className="hidden md:block">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight">
          Profile
        </h1>
        <p className="text-sm font-medium text-slate-500 mt-1">
          Manage your personal information
        </p>
      </div>

      {/* Profile Layout matching Screen 10 on mobile and split view on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
        {/* Left Column / Mobile Top: Avatar & Summary Card */}
        <div className="lg:col-span-4 soft-glass-card p-6 sm:p-8 flex flex-col items-center text-center space-y-3">
          <div className="relative group">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-4 border-white shadow-lg bg-slate-100">
              <img
                src={formData.avatarUrl || '/assets/profile_user.png'}
                alt={formData.fullName}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            </div>
            <button
              className="absolute bottom-0 right-0 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#111827] text-white flex items-center justify-center shadow-md hover:bg-slate-800 transition-colors"
              title="Change Photo"
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
          </div>

          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#111827]">
              {formData.fullName}
            </h2>
            <button
              onClick={() => {
                const nameInput = document.getElementById('fullName');
                if (nameInput) nameInput.focus();
              }}
              className="text-xs font-semibold text-[#007AFF] hover:underline mt-0.5"
            >
              Edit Profile
            </button>
          </div>
        </div>

        {/* Right Column / Mobile Form: Personal Information Form matching Screen 10 */}
        <div className="lg:col-span-8 soft-glass-card p-5 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              {/* Full Name */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-500 mb-1.5" htmlFor="fullName">
                  Full Name
                </label>
                <input
                  id="fullName"
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full px-4 py-2.5 text-xs rounded-2xl bg-white border border-slate-200/90 text-[#111827] font-semibold focus:outline-none focus:ring-2 focus:ring-[#007AFF]/30"
                />
              </div>

              {/* Email */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-500 mb-1.5" htmlFor="email">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-2.5 text-xs rounded-2xl bg-white border border-slate-200/90 text-[#111827] font-semibold focus:outline-none focus:ring-2 focus:ring-[#007AFF]/30"
                />
              </div>

              {/* Age */}
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5" htmlFor="age">
                  Age
                </label>
                <input
                  id="age"
                  type="number"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-2.5 text-xs rounded-2xl bg-white border border-slate-200/90 text-[#111827] font-semibold focus:outline-none focus:ring-2 focus:ring-[#007AFF]/30"
                />
              </div>

              {/* Gender */}
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5" htmlFor="gender">
                  Gender
                </label>
                <select
                  id="gender"
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value as any })}
                  className="w-full px-4 py-2.5 text-xs rounded-2xl bg-white border border-slate-200/90 text-[#111827] font-semibold focus:outline-none focus:ring-2 focus:ring-[#007AFF]/30"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Height */}
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5" htmlFor="height">
                  Height
                </label>
                <input
                  id="height"
                  type="text"
                  value={formData.height}
                  onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                  className="w-full px-4 py-2.5 text-xs rounded-2xl bg-white border border-slate-200/90 text-[#111827] font-semibold focus:outline-none focus:ring-2 focus:ring-[#007AFF]/30"
                />
              </div>

              {/* Weight */}
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5" htmlFor="weight">
                  Weight
                </label>
                <input
                  id="weight"
                  type="text"
                  value={formData.weight}
                  onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                  className="w-full px-4 py-2.5 text-xs rounded-2xl bg-white border border-slate-200/90 text-[#111827] font-semibold focus:outline-none focus:ring-2 focus:ring-[#007AFF]/30"
                />
              </div>

              {/* Activity Level */}
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5" htmlFor="activityLevel">
                  Activity Level
                </label>
                <select
                  id="activityLevel"
                  value={formData.activityLevel}
                  onChange={(e) => setFormData({ ...formData, activityLevel: e.target.value as any })}
                  className="w-full px-4 py-2.5 text-xs rounded-2xl bg-white border border-slate-200/90 text-[#111827] font-semibold focus:outline-none focus:ring-2 focus:ring-[#007AFF]/30"
                >
                  <option value="Sedentary">Sedentary</option>
                  <option value="Moderate">Moderate</option>
                  <option value="Active">Active</option>
                  <option value="Very Active">Very Active</option>
                </select>
              </div>

              {/* Medical Conditions */}
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5" htmlFor="medicalConditions">
                  Medical Conditions
                </label>
                <select
                  id="medicalConditions"
                  value={formData.medicalConditions}
                  onChange={(e) => setFormData({ ...formData, medicalConditions: e.target.value })}
                  className="w-full px-4 py-2.5 text-xs rounded-2xl bg-white border border-slate-200/90 text-[#111827] font-semibold focus:outline-none focus:ring-2 focus:ring-[#007AFF]/30"
                >
                  <option value="None">None</option>
                  <option value="Hypertension">Hypertension</option>
                  <option value="Asthma">Asthma</option>
                  <option value="Arrhythmia">Arrhythmia</option>
                </select>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              {isSaved ? (
                <div className="flex items-center gap-2 text-emerald-600 text-xs font-bold">
                  <Check className="w-4 h-4" />
                  <span>Profile updated successfully!</span>
                </div>
              ) : (
                <div />
              )}

              <button
                type="submit"
                className="btn-pill-dark w-full sm:w-auto px-8 py-2.5 text-xs font-bold shadow-sm"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
