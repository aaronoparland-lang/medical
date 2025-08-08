'use client';

import React, { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/Button';
import useRequireAuth from '@/hooks/useRequireAuth';
import { Camera, User } from 'lucide-react';

interface UserProfile {
  name: string;
  email: string;
  bio: string;
  specialization: string;
  year: string;
  institution: string;
  location: string;
  phone: string;
  avatar: string | null;
}

export default function ProfilePage() {
  const { isLoading, session } = useRequireAuth();

  const [profile, setProfile] = useState<UserProfile>({
    name: '',
    email: '',
    bio: '',
    specialization: '',
    year: '',
    institution: '',
    location: '',
    phone: '',
    avatar: null,
  });

  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  useEffect(() => {
    if (session?.user) {
      setProfile({
        name: session.user.name || '',
        email: session.user.email || '',
        bio: session.user.bio || '',
        specialization: session.user.specialization || '',
        year: session.user.year || '',
        institution: session.user.institution || '',
        location: '',
        phone: '',
        avatar: null,
      });
    }
  }, [session]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    setSaveMessage('');

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      // In a real app, you would save profile to the API
      // api.post('/user/profile', profile);

      setSaveMessage('Profile saved successfully');
      setTimeout(() => setSaveMessage(''), 3000);
    } catch (error) {
      console.error('Error saving profile:', error);
      setSaveMessage('Error saving profile');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[80vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Your Profile</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <User className="h-5 w-5 mr-2" />
            Personal Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="md:col-span-2 flex flex-col items-center mb-4">
              <div className="relative">
                <div className="h-32 w-32 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 text-4xl font-bold overflow-hidden">
                  {previewImage ? (
                    <img src={previewImage} alt="Profile" className="h-full w-full object-cover" />
                  ) : (
                    profile.name.charAt(0) || 'U'
                  )}
                </div>
                <label
                  htmlFor="avatar-upload"
                  className="absolute bottom-0 right-0 bg-blue-500 text-white p-2 rounded-full cursor-pointer"
                >
                  <Camera className="h-4 w-4" />
                  <input
                    id="avatar-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageChange}
                    aria-label="Upload profile picture"
                  />
                </label>
              </div>
              <p className="text-sm text-gray-500 mt-2">
                Click the camera icon to upload a profile picture
              </p>
            </div>

            <div>
              <label htmlFor="name" className="block text-sm font-medium mb-1">Full Name</label>
              <input
                id="name"
                type="text"
                name="name"
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                value={profile.name}
                onChange={handleChange}
                placeholder="Enter your full name"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-1">Email</label>
              <input
                id="email"
                type="email"
                name="email"
                className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100"
                value={profile.email}
                readOnly
                placeholder="Your email address"
              />
              <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
            </div>

            <div className="md:col-span-2">
              <label htmlFor="bio" className="block text-sm font-medium mb-1">Bio</label>
              <textarea
                id="bio"
                name="bio"
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                value={profile.bio}
                onChange={handleChange}
                placeholder="Tell us about yourself..."
              />
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium mb-1">Phone Number</label>
              <input
                id="phone"
                type="tel"
                name="phone"
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                value={profile.phone}
                onChange={handleChange}
                placeholder="Enter your phone number"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Location</label>
              <input
                type="text"
                name="location"
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                value={profile.location}
                onChange={handleChange}
                placeholder="City, Country"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Academic Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <label className="block text-sm font-medium mb-1">Institution</label>
              <input
                type="text"
                name="institution"
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                value={profile.institution}
                onChange={handleChange}
                placeholder="University or Medical School"
              />
            </div>

            <div>
              <label htmlFor="year" className="block text-sm font-medium mb-1">Year</label>
              <select
                id="year"
                name="year"
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                value={profile.year}
                onChange={handleChange}
                title="Select your current year of study"
              >
                <option value="">Select Year</option>
                <option value="1">1st Year</option>
                <option value="2">2nd Year</option>
                <option value="3">3rd Year</option>
                <option value="4">4th Year</option>
                <option value="5">5th Year</option>
                <option value="6">6th Year</option>
                <option value="resident">Resident</option>
                <option value="fellow">Fellow</option>
                <option value="attending">Attending</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        {saveMessage && (
          <div
            className={`mr-4 py-2 px-4 rounded-md ${
              saveMessage.includes('Error')
                ? 'bg-red-100 text-red-700'
                : 'bg-green-100 text-green-700'
            }`}
          >
            {saveMessage}
          </div>
        )}
        <Button
          variant="default"
          onClick={handleSaveProfile}
          disabled={isSaving}
          className={isSaving ? 'opacity-50 cursor-not-allowed' : ''}
        >
          {isSaving ? 'Saving...' : 'Save Profile'}
        </Button>
      </div>
    </div>
  );
}
