// src/services/api.js — FINAL FIX
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',  // ← THIS IS CORRECT
});

// SUPER IMPORTANT: SEND USER DATA WITH EVERY REQUEST
api.interceptors.request.use((config) => {
  const user = localStorage.getItem('user');
  if (user) {
    config.headers['user'] = user;  // ← This sends CitizenID to backend
  }
  return config;
});
