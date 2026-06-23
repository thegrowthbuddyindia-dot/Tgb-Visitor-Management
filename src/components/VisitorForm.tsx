import React, { useState } from "react";
import { Visitor } from "../types";
import { PlusCircle, Search, User, Briefcase, Phone, Mail, Award, Users, CheckSquare } from "lucide-react";

interface VisitorFormProps {
  onAddVisitor: (visitorData: Partial<Visitor>) => Promise<void>;
  employees: string[];
}

const INTERESTS_OPTIONS = [
  "SMM/Social Media",
  "SEO Optimization",
  "Google & Meta Ads",
  "Website Design & Dev",
  "Brand Identity & Logo",
  "Content Marketing",
  "Influencer Marketing"
];

export default function VisitorForm({ onAddVisitor, employees }: VisitorFormProps) {
  const [name, setName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [referredBy, setReferredBy] = useState("");
  const [assignedTo, setAssignedTo] = useState(employees[0] || "Admin");
  const [interests, setInterests] = useState<string[]>([]);
  const [status, setStatus] = useState<Visitor["status"]>("Meeting Scheduled");
  const [customTag, setCustomTag] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleInterestToggle = (interest: string) => {
    if (interests.includes(interest)) {
      setInterests(interests.filter((i) => i !== interest));
    } else {
      setInterests([...interests, interest]);
    }
  };

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    if (customTag.trim() && !tags.includes(customTag.trim())) {
      setTags([...tags, customTag.trim()]);
      setCustomTag("");
    }
  };

  const handleRemoveTag = (indexToRemove: number) => {
    setTags(tags.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (!name.trim()) {
      setError("Please key in the Visitor's Name.");
      return;
    }
    if (!phone.trim()) {
      setError("Please key in a valid contact number.");
      return;
    }

    setLoading(true);
    try {
      await onAddVisitor({
        name: name.trim(),
        businessName: businessName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        interests,
        referredBy: referredBy.trim() || "Walk-In / Direct",
        assignedTo,
        status,
        tags
      });

      // Reset form upon successful addition
      setName("");
      setBusinessName("");
      setPhone("");
      setEmail("");
      setReferredBy("");
      setInterests([]);
      setTags([]);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message || "Failed to log visitor details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="new_visitor_form_container" className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
      <div className="flex items-center gap-2 mb-4 border-b border-gray-100 pb-3">
        <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
          <PlusCircle className="w-5 h-5 text-[#0A1140]" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-[#0A1140] tracking-tight">New Visitor Form</h2>
          <p className="text-xs text-gray-400">Fill in details for on-site clients / digital marketing prospects</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-red-50 text-red-600 text-xs rounded-lg font-medium">
            {error}
          </div>
        )}
        {success && (
          <div className="p-3 bg-emerald-50 text-emerald-800 text-xs rounded-lg font-medium">
            ✓ Visitor logged successfully! Added to queue.
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Visitor Name */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
              Visitor's Full Name *
            </label>
            <div className="relative">
              <User className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="e.g. Ramesh Bhai Patel"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0A1140]/10 focus:border-[#0A1140] transition"
                required
              />
            </div>
          </div>

          {/* Business Name */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
              Business / Brand Name
            </label>
            <div className="relative">
              <Briefcase className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="e.g. Patel Agro Industries"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0A1140]/10 focus:border-[#0A1140] transition"
              />
            </div>
          </div>

          {/* Phone Number */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
              Contact Phone *
            </label>
            <div className="relative">
              <Phone className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <input
                type="tel"
                placeholder="e.g. 9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0A1140]/10 focus:border-[#0A1140] transition"
                required
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <input
                type="email"
                placeholder="e.g. contact@patelagro.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0A1140]/10 focus:border-[#0A1140] transition"
              />
            </div>
          </div>

          {/* Referred By */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
              How did they find "The Growth Buddy"?
            </label>
            <div className="relative">
              <Award className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="e.g. Instagram, Friend, Google search, Kishan"
                value={referredBy}
                onChange={(e) => setReferredBy(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0A1140]/10 focus:border-[#0A1140] transition"
              />
            </div>
          </div>

          {/* Attending Employee */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
              Assigned Consultant / Exec
            </label>
            <div className="relative">
              <Users className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <select
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-gray-200 bg-white rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0A1140]/10 focus:border-[#0A1140] transition appearance-none"
              >
                {employees.map((emp) => (
                  <option key={emp} value={emp}>
                    {emp}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Digital Marketing Interests Checklist */}
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">
            Interested Services / Growth Plans
          </label>
          <div className="flex flex-wrap gap-2">
            {INTERESTS_OPTIONS.map((interest) => {
              const isSelected = interests.includes(interest);
              return (
                <button
                  type="button"
                  key={interest}
                  onClick={() => handleInterestToggle(interest)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition flex items-center gap-1.5 border ${
                    isSelected
                      ? "bg-blue-50 border-blue-200 text-[#0A1140] font-semibold"
                      : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  <CheckSquare className={`w-3.5 h-3.5 ${isSelected ? "text-[#0A1140]" : "text-gray-300"}`} />
                  {interest}
                </button>
              );
            })}
          </div>
        </div>

        {/* Status Selection and Initial Tags */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {/* Arrival Status */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
              Initial Arrival Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as Visitor["status"])}
              className="w-full px-3 py-2 border border-gray-200 bg-white rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0A1140]/10 focus:border-[#0A1140] transition"
            >
              <option value="New">Just Arrived / Greeting</option>
              <option value="Meeting Scheduled">Meeting Scheduled</option>
              <option value="Meeting Done">Meeting Done</option>
              <option value="Followup Needed">Needs Quick Follow-up</option>
            </select>
          </div>

          {/* Quick tags additions */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">
              Visitor Tags (e.g. Urgent, High Budget, Local Business)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add tag..."
                value={customTag}
                onChange={(e) => setCustomTag(e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0A1140]/10 focus:border-[#0A1140] transition"
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="px-3 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-xl text-xs font-medium transition cursor-pointer"
              >
                Add
              </button>
            </div>

            {/* Render added tags */}
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 bg-gray-100 hover:bg-red-50 hover:text-red-700 border border-gray-200 text-gray-700 font-medium px-2 py-0.5 rounded-lg text-[10px] cursor-pointer transition"
                    onClick={() => handleRemoveTag(idx)}
                    title="Click to remove"
                  >
                    #{tag} ✕
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Submit button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-2.5 rounded-xl text-sm font-semibold tracking-wide text-white bg-[#0A1140] hover:bg-[#0A1140]/90 transition shadow duration-150 cursor-pointer flex items-center justify-center gap-2 ${
              loading ? "opacity-75 cursor-not-allowed" : ""
            }`}
          >
            {loading ? (
              <span className="inline-block border-2 border-white/50 border-t-white rounded-full w-4 h-4 animate-spin"></span>
            ) : null}
            Save & Add to Marketing Pipeline
          </button>
        </div>
      </form>
    </div>
  );
}
