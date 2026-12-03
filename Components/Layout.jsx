import React from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

export default function Layout({ title, children }) {
    return (
        <div className='flex min-h-screen'>
            <Sidebar />
            <div className='flex-1 flex flex-col min-w-0'>
                <Navbar title={title} />
                <main className='flex-1 p-6 overflow-x-hidden'>{children}</main>
            </div>
        </div>
    );
}