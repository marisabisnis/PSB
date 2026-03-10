'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { questions as rawQuestions } from '@/data/questions';

// P-10 FIX: Fisher-Yates shuffle untuk mengacak urutan soal & opsi
function shuffleArray<T>(arr: T[]): T[] {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

const TIMER_MINUTES = 60; // B-10: durasi ujian dalam menit

function TestContent() {
    const searchParams = useSearchParams();
    const id = searchParams ? searchParams.get('id') : '';

    const [hasStarted, setHasStarted] = useState(false);
    const [currentIdx, setCurrentIdx] = useState(0);
    const [answers, setAnswers] = useState<Record<number, string>>({});
    const [isFinished, setIsFinished] = useState(false);
    const [kategori, setKategori] = useState('');
    const [score, setScore] = useState(0);
    // P-10 FIX: Soal di-shuffle saat mulai ujian
    const [questions, setQuestions] = useState(rawQuestions);
    // B-10 FIX: Timer ujian
    const [timeLeft, setTimeLeft] = useState(TIMER_MINUTES * 60);
    // P-1 FIX: Test token untuk verifikasi
    const [testToken, setTestToken] = useState('');

    // Protect route — redirect tanpa alert
    useEffect(() => {
        if (typeof window !== 'undefined' && !id && !isFinished) {
            window.location.href = '/status';
        }
    }, [id, isFinished]);

    const handleSelect = (option: string) => {
        setAnswers({ ...answers, [currentIdx]: option });
    };

    const handleNext = () => {
        if (currentIdx < questions.length - 1) {
            setCurrentIdx(currentIdx + 1);
        } else {
            calculateResult();
        }
    };

    const handlePrev = () => {
        if (currentIdx > 0) setCurrentIdx(currentIdx - 1);
    };

    // P-10 & P-1 FIX: Start ujian — shuffle soal, opsi, dan generate token
    const startExam = async () => {
        const shuffled = shuffleArray(rawQuestions).map(q => ({
            ...q,
            options: shuffleArray(q.options),
        }));
        setQuestions(shuffled);
        setHasStarted(true);
        setTimeLeft(TIMER_MINUTES * 60);
        // P-1: Generate test token dari backend
        const apiUrl = process.env.NEXT_PUBLIC_API_URL;
        if (apiUrl && id) {
            try {
                const res = await fetch(apiUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ action: 'generateTestToken', noDaftar: id }),
                });
                const json = await res.json();
                if (json.data?.token) setTestToken(json.data.token);
            } catch (e) { console.error('Token generation failed:', e); }
        }
    };

    // B-10 FIX: Timer countdown
    useEffect(() => {
        if (!hasStarted || isFinished) return;
        if (timeLeft <= 0) { calculateResult(); return; }
        const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
        return () => clearInterval(timer);
    }, [hasStarted, isFinished, timeLeft]); // eslint-disable-line react-hooks/exhaustive-deps

    const calculateResult = () => {
        let correct = 0;
        questions.forEach((q, i) => {
            if (answers[i] === q.correct) correct++;
        });

        const percentage = (correct / questions.length) * 100;
        setScore(correct);

        let predikat = "Baik";
        if (percentage > 50 && percentage <= 80) {
            predikat = "Sangat Baik";
        } else if (percentage > 80) {
            predikat = "Luar Biasa";
        }

        setKategori(predikat);
        setIsFinished(true);

        // P-1 FIX: Send test result dengan test_token
        const apiUrl = process.env.NEXT_PUBLIC_API_URL;
        if (apiUrl && id) {
            fetch(apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'submitTestResult',
                    noDaftar: id,
                    skor: correct,
                    totalSoal: questions.length,
                    predikat: predikat,
                    test_token: testToken,
                })
            }).catch(console.error);
        }
    };

    if (isFinished) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
                <div className="glass p-10 rounded-3xl max-w-lg text-center shadow-2xl border-emerald-500/30">
                    <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
                        <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-2">Ujian Selesai!</h1>
                    <p className="text-slate-600 dark:text-slate-400 mb-8">Alhamdulillah, ujian telah diselesaikan. Berikut adalah hasil evaluasi ananda.</p>

                    <div className="bg-emerald-50 dark:bg-emerald-900/20 p-6 rounded-2xl border border-emerald-200 dark:border-emerald-800 mb-4">
                        <span className="block text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1">Predikat</span>
                        <span className="block text-4xl font-black text-emerald-600 dark:text-emerald-400">{kategori}</span>
                    </div>

                    <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-xl text-sm text-slate-600 dark:text-slate-400 mb-6">
                        <p>Benar: <strong>{score}</strong> dari <strong>{questions.length}</strong> soal ({Math.round((score / questions.length) * 100)}%)</p>
                    </div>

                    <p className="mt-4 text-sm text-slate-500">Hasil ini telah otomatis tersimpan di sistem kami. Pengumuman resmi akan diinfokan lebih lanjut.</p>
                </div>
            </div>
        );
    }

    if (!hasStarted) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
                <div className="glass p-8 rounded-3xl max-w-md w-full shadow-2xl text-center">
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-white mb-4">Ujian Seleksi Masuk</h1>
                    <div className="text-left bg-slate-100 dark:bg-slate-800 p-4 rounded-xl mb-6 text-sm text-slate-700 dark:text-slate-300 space-y-2 border border-slate-200 dark:border-slate-700">
                        <p><strong>Jumlah Soal:</strong> {questions.length} Pilihan Ganda</p>
                        <p><strong>Materi:</strong> Matematika Dasar & Bahasa Indonesia</p>
                        <p><strong>Sistem:</strong> Kerjakan dengan jujur dan teliti.</p>
                        <p><strong>Nomor Pendaftaran:</strong> {id}</p>
                    </div>
                    <button
                        onClick={startExam}
                        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 rounded-xl shadow-lg transition-transform hover:-translate-y-1"
                    >
                        Bismillah, Mulai Ujian
                    </button>
                </div>
            </div>
        );
    }

    const q = questions[currentIdx];

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 px-4 sm:px-6">
            <div className="max-w-3xl mx-auto">

                {/* Progress Bar */}
                <div className="mb-8 p-4 glass rounded-2xl shadow-sm flex items-center justify-between">
                    <div className="flex-grow mr-4">
                        <div className="h-2 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-emerald-500 transition-all duration-300"
                                style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
                            ></div>
                        </div>
                        <p className="text-xs text-slate-500 mt-2 ml-1">Soal {currentIdx + 1} dari {questions.length}</p>
                    </div>
                    <div className="flex items-center gap-3">
                        {/* B-10 FIX: Timer display */}
                        <div className={`px-3 py-2 rounded-lg text-sm font-bold font-mono ${timeLeft <= 300 ? 'bg-red-600 text-white animate-pulse' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'}`}>
                            ⏱ {String(Math.floor(timeLeft / 60)).padStart(2, '0')}:{String(timeLeft % 60).padStart(2, '0')}
                        </div>
                        <div className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-bold font-mono">
                            {q.tipe === 'MTK' ? '♾️ MATEMATIKA' : '📖 B.INDONESIA'}
                        </div>
                    </div>
                </div>

                {/* Question Card */}
                <div className="glass p-8 sm:p-10 rounded-3xl shadow-xl min-h-[400px] flex flex-col relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-bl-full -z-10"></div>

                    <h2 className="text-xl sm:text-2xl font-serif leading-relaxed text-slate-900 dark:text-white mb-8">
                        <span className="font-bold text-emerald-600 mr-2">{currentIdx + 1}.</span> {q.question}
                    </h2>

                    <div className="space-y-3 flex-grow z-10">
                        {q.options.map((opt, i) => (
                            <label
                                key={i}
                                className={`flex text-slate-800 dark:text-slate-200 items-center p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 hover:shadow-md
                  ${answers[currentIdx] === opt
                                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30 font-semibold shadow-sm'
                                        : 'border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-800/50 hover:border-emerald-300'}`}
                            >
                                <input
                                    type="radio"
                                    name={`q-${currentIdx}`}
                                    value={opt}
                                    checked={answers[currentIdx] === opt}
                                    onChange={() => handleSelect(opt)}
                                    className="w-5 h-5 text-emerald-600 border-slate-300 focus:ring-emerald-500 mr-4"
                                />
                                <span className="text-lg">{opt}</span>
                            </label>
                        ))}
                    </div>

                    <div className="flex justify-between mt-10 pt-6 border-t border-slate-200 dark:border-slate-700">
                        <button
                            onClick={handlePrev}
                            disabled={currentIdx === 0}
                            className="px-6 py-3 font-medium text-slate-600 dark:text-slate-300 disabled:opacity-30 transition-colors hover:text-emerald-600"
                        >
                            &larr; Sebelumnya
                        </button>

                        <button
                            onClick={handleNext}
                            disabled={!answers[currentIdx]}
                            className="px-8 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/20 disabled:opacity-50 transition-all hover:-translate-y-1"
                        >
                            {currentIdx === questions.length - 1 ? 'Selesai & Kumpulkan' : 'Selanjutnya →'}
                        </button>
                    </div>
                </div>

            </div>
        </div>
    );
}

export default function TestOnline() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 font-bold text-xl">Loading Ujian...</div>}>
            <TestContent />
        </Suspense>
    );
}
