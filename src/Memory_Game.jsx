import React, { useState, useEffect } from 'react';
import './index.css';

const ALL_SYMBOLS = ['🍎', '🍌', '🍇', '🍉', '🍓', '🍒', '🍍', '🥝', '🍊', '🍋', '🥑', '🥥'];

const DIFFICULTY_SETTINGS = {
    easy: { name: 'سهل 🟢', pairs: 4, maxMoves: 30, cols: 4, timeLimit: 120 },
    medium: { name: 'متوسط 🟡', pairs: 6, maxMoves: 25, cols: 4, timeLimit: 80 },
    hard: { name: 'صعب 🔥', pairs: 10, maxMoves: 35, cols: 5, timeLimit: 90 },
    impossible: { name: 'مستحيل 💀', pairs: 12, maxMoves: 40, cols: 6, timeLimit: 100 }
};

const shuffleArray = (array) => {
    return array
        .map((value) => ({ value, sort: Math.random() }))
        .sort((a, b) => a.sort - b.sort)
        .map(({ value }) => value);
};

function Memory_Game() {
    const [difficulty, setDifficulty] = useState('medium');
    const [cards, setCards] = useState([]);
    const [flippedCards, setFlippedCards] = useState([]);
    const [matchedCards, setMatchedCards] = useState([]);
    const [wrongCards, setWrongCards] = useState([]);
    const [moves, setMoves] = useState(0);
    const [gameWon, setGameWon] = useState(false);
    const [gameOver, setGameOver] = useState(false);
    const [confettiPieces, setConfettiPieces] = useState([]);

    const [timeLeft, setTimeLeft] = useState(DIFFICULTY_SETTINGS['medium'].timeLimit);
    const [gameStarted, setGameStarted] = useState(false);
    const [isChecking, setIsChecking] = useState(false);

    const currentSetting = DIFFICULTY_SETTINGS[difficulty];

    const initGame = (currentDiff = difficulty) => {
        const setting = DIFFICULTY_SETTINGS[currentDiff];
        const selectedSymbols = ALL_SYMBOLS.slice(0, setting.pairs);

        const initialeCards = shuffleArray([...selectedSymbols, ...selectedSymbols]).map((symbol, index) => ({
            id: index,
            symbol,
        }));

        setCards(initialeCards);
        setFlippedCards([]);
        setMatchedCards([]);
        setWrongCards([]);
        setMoves(0);
        setGameWon(false);
        setGameOver(false);
        setConfettiPieces([]);
        setTimeLeft(setting.timeLimit);
        setGameStarted(false);
        setIsChecking(false);
    };

    useEffect(() => {
        initGame();
    }, [difficulty]);

    useEffect(() => {
        if (!gameStarted || gameOver || gameWon || timeLeft <= 0) return;

        const timer = setInterval(() => {
            setTimeLeft((prev) => prev - 1);
        }, 1000);

        return () => clearInterval(timer);
    }, [timeLeft, gameOver, gameWon, gameStarted]);

    useEffect(() => {
        if (timeLeft === 0 && !gameWon && !gameOver) {
            setGameOver(true);
        }
    }, [timeLeft, gameWon, gameOver]);

    useEffect(() => {
        if (flippedCards.length === 2) {
            setIsChecking(true);
            const [first, second] = flippedCards;

            setMoves((prev) => prev + 1);

            setTimeout(() => {
                if (cards[first].symbol === cards[second].symbol) {
                    setMatchedCards((prev) => [...prev, cards[first].id, cards[second].id]);
                    setFlippedCards([]);
                    setIsChecking(false);
                } else {
                    setWrongCards([cards[first].id, cards[second].id]);

                    setTimeout(() => {
                        setFlippedCards([]);
                        setWrongCards([]);
                        setIsChecking(false);
                    }, 800);
                }
            }, 600);
        }
    }, [flippedCards, cards]);

    useEffect(() => {
        if (cards.length > 0 && matchedCards.length === cards.length && !gameWon) {
            setGameWon(true);
            setGameStarted(false);
            const colors = ['#FFC107', '#FF5722', '#E91E63', '#9C27B0', '#00BCD4', '#4CAF50'];
            const pieces = Array.from({ length: 80 }).map((_, index) => ({
                id: index,
                left: `${Math.random() * 100}%`,
                delay: `${Math.random() * 2.5}s`,
                color: colors[Math.floor(Math.random() * colors.length)],
            }));
            setConfettiPieces(pieces);
        }
    }, [matchedCards, cards, gameWon]);

    useEffect(() => {
        if (moves >= currentSetting.maxMoves && !gameWon && cards.length > 0 && !gameOver) {
            if (matchedCards.length !== cards.length) {
                setGameOver(true);
                setGameStarted(false);
            }
        }
    }, [moves, currentSetting.maxMoves, gameWon, cards, matchedCards, gameOver]);

    const handleCardClick = (index) => {
        if (
            !gameStarted ||
            flippedCards.includes(index) ||
            matchedCards.includes(cards[index].id) ||
            wrongCards.length > 0 ||
            gameOver ||
            gameWon ||
            isChecking ||
            flippedCards.length >= 2
        ) return;

        setFlippedCards((prev) => [...prev, index]);
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    return (
        <div className="container text-center py-4 px-2" style={{ fontFamily: 'Segoe UI, sans-serif', direction: 'rtl', maxWidth: '600px' }}>
            {gameWon && (
                <div className="confetti-container">
                    {confettiPieces.map((piece) => (
                        <div
                            key={piece.id}
                            className="confetti-piece"
                            style={{
                                left: piece.left,
                                animationDelay: piece.delay,
                                backgroundColor: piece.color,
                            }}
                        />
                    ))}
                </div>
            )}

            <h1 className="mb-4 fw-bold" style={{ color: '#2c3e50', fontSize: 'calc(1.8rem + 1vw)' }}>memory game</h1>

            <div className="d-flex justify-content-center flex-wrap gap-2 mb-4">
                {Object.keys(DIFFICULTY_SETTINGS).map((level) => (
                    <button
                        key={level}
                        onClick={() => setDifficulty(level)}
                        disabled={gameStarted || (moves > 0 && !gameOver && !gameWon)}
                        className={`btn px-3 py-2 fw-bold ${difficulty === level
                            ? 'btn-dark shadow scale-up'
                            : 'btn-outline-secondary'
                            }`}
                        style={{ borderRadius: '20px', transition: 'all 0.2s', flex: '1 1 auto', minWidth: '75px', fontSize: '14px' }}
                    >
                        {DIFFICULTY_SETTINGS[level].name}
                    </button>
                ))}
            </div>

            <div className="card mx-auto p-3 mb-4 shadow-sm" style={{ maxWidth: '100%', borderRadius: '15px', backgroundColor: '#f8f9fa' }}>
                <div className="row align-items-center">
                    <div className="col">
                        <small className="text-secondary d-block fw-bold" style={{ fontSize: '13px' }}>الوقت المتبقي</small>
                        <span className={`fs-4 fw-bold ${timeLeft <= 15 ? 'text-danger bounce' : 'text-dark'}`}>
                            {formatTime(timeLeft)}
                        </span>
                    </div>
                    <div className="col">
                        <small className="text-secondary d-block fw-bold" style={{ fontSize: '13px' }}>الحركات</small>
                        <span className={`fs-4 fw-bold ${moves >= currentSetting.maxMoves - 5 ? 'text-danger' : 'text-dark'}`}>
                            {moves} / {currentSetting.maxMoves}
                        </span>
                    </div>
                </div>
            </div>

            {gameWon && (
                <div className="alert alert-success mx-auto fw-bold fs-4 mb-4" style={{ maxWidth: '100%', borderRadius: '12px' }}>
                    كفو اصطورة فزت بالمستوى {currentSetting.name}!
                </div>
            )}

            {gameOver && (
                <div className="alert alert-danger mx-auto fw-bold fs-5 mb-4" style={{ maxWidth: '100%', borderRadius: '12px' }}>
                    {timeLeft === 0 ? " انتهى الوقت! راحت عليك." : `💀 انتهت المحاولات! ما قدرت  ${currentSetting.name}.`}
                    <button onClick={() => initGame()} className="btn btn-danger btn-sm d-block mx-auto mt-2 px-3">جرب حظك ثاني </button>
                </div>
            )}

            <div className="d-flex justify-content-center gap-3 mb-4">
                <button
                    onClick={() => initGame()}
                    className="btn btn-info text-white px-4 py-2 fw-bold shadow-sm"
                    style={{ borderRadius: '25px', backgroundColor: '#17a2b8', border: 'none', flex: '1', fontSize: '14px' }}
                >
                    تصفير التحدي
                </button>

                {!gameOver && !gameWon && (
                    <button
                        onClick={() => setGameStarted(!gameStarted)}
                        className={`btn px-4 py-2 fw-bold shadow-sm transition-all ${gameStarted ? 'btn-danger' : 'btn-success'}`}
                        style={{ borderRadius: '25px', border: 'none', flex: '1', fontSize: '14px' }}
                    >
                        {gameStarted ? 'إيقاف مؤقت  (Stop)' : moves > 0 ? 'تكملة اللعبة  (Start)' : 'ابدأ اللعبة  (Start)'}
                    </button>
                )}
            </div>

            <div
                className={!gameStarted && !gameWon ? "paused-grid" : ""}
                style={{
                    display: "grid",
                    gap: "8px",
                    gridTemplateColumns: `repeat(${currentSetting.cols}, min(90px, calc((100vw - 32px) / ${currentSetting.cols} - 8px)))`,
                    justifyContent: "center",
                    margin: "0 auto",
                    maxWidth: "100%",
                    padding: "5px",
                    position: "relative"
                }}
            >
                {!gameStarted && !gameWon && (
                    <div style={{
                        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                        backgroundColor: 'rgba(255,255,255,0.4)', zIndex: 100,
                        display: 'flex', justifyContent: 'center', alignItems: 'center',
                        fontSize: '20px', fontWeight: 'bold', color: '#2c3e50', borderRadius: '12px'
                    }}>
                        {moves > 0 ? '' : ''}
                    </div>
                )}

                {cards.map((card, index) => {
                    const isFlipped = flippedCards.includes(index);
                    const isMatched = matchedCards.includes(card.id);
                    const isWrong = wrongCards.includes(card.id);

                    let cardStateClass = "";
                    if (isMatched) cardStateClass = "card-matched";
                    else if (isWrong) cardStateClass = "card-wrong";

                    const isOpen = isFlipped || isMatched || isWrong;

                    return (
                        <div
                            key={card.id}
                            onClick={() => handleCardClick(index)}
                            className={`card-container ${isOpen ? 'is-flipped' : ''} ${cardStateClass}`}
                            style={{
                                width: '100%',
                                aspectRatio: '1 / 1',
                                cursor: 'pointer'
                            }}
                        >
                            <div className="card-inner">
                                <div className="card-front" style={{ fontSize: 'clamp(1.5rem, 6vw, 2.5rem)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    {card.symbol}
                                </div>
                                <div className="card-back" style={{ fontSize: 'clamp(8px, 1.8vw, 11px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2px', lineHeight: '1.2' }}>
                                    <span>اضغط للقلب يا قلب ❤️</span>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export default Memory_Game;