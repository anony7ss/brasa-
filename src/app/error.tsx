"use client";
export default function ErrorPage({ reset }: { reset: () => void }) { return <section className="not-found" data-nav-tone="dark"><h1>A chapa deu<br/>uma <em>pausa.</em></h1><p>Não foi possível carregar esta página. Tente novamente; seu carrinho salvo continua no navegador.</p><button className="button button-dark" onClick={reset}>Tentar novamente</button></section>; }
