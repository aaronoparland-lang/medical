'use client';
import React from 'react';

export default function MockDashboard({ user = { name: 'Test User' } }) {
  return (
    <div>
      <h1>Dashboard</h1>
      <p>Welcome back, {user.name}!</p>
      <div>
        <h2>Recent Courses</h2>
        <div>
          <div>Introduction to Anatomy</div>
          <div>Physiology Fundamentals</div>
        </div>
      </div>
    </div>
  );
}
