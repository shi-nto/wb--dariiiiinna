import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './components/Dashboard';

function SimpleApp() {
  return React.createElement(
    BrowserRouter,
    null,
    React.createElement(
      'div',
      { 
        style: { 
          minHeight: '100vh', 
          backgroundColor: '#f8fafc',
          fontFamily: 'Arial, sans-serif'
        }
      },
      React.createElement(
        'header',
        { 
          style: { 
            backgroundColor: '#4a5568', 
            color: 'white', 
            padding: '1rem', 
            display: 'flex', 
            justifyContent: 'space-between',
            alignItems: 'center'
          }
        },
        React.createElement('h1', { style: { margin: 0, fontSize: '1.5rem' } }, 'Mon Application React'),
        React.createElement(
          'nav',
          null,
          React.createElement(
            'ul',
            { 
              style: { 
                display: 'flex', 
                listStyle: 'none', 
                margin: 0, 
                padding: 0, 
                gap: '1rem' 
              }
            },
            React.createElement(
              'li',
              null,
              React.createElement('a', { href: '/dashboard', style: { color: 'white', textDecoration: 'none' } }, 'Dashboard')
            ),
            React.createElement(
              'li',
              null,
              React.createElement('a', { href: '/profile', style: { color: 'white', textDecoration: 'none' } }, 'Profil')
            )
          )
        )
      ),
      React.createElement(
        'main',
        null,
        React.createElement(
          Routes,
          null,
          React.createElement(Route, { path: '/dashboard', element: React.createElement(Dashboard) }),
          React.createElement(Route, { path: '/profile', element: React.createElement('div', { style: { padding: '2rem' } }, 'Page de profil') }),
          React.createElement(Route, { path: '*', element: React.createElement(Navigate, { to: '/dashboard' }) })
        )
      )
    )
  );
}

export default SimpleApp;
