# Plano

- `domain/scoring/answer-key.ts`: corrige as respostas com o gabarito e os parâmetros de cada item.
- `infrastructure/scoring/answer-key-codec.ts`: embaralha os bytes com uma sequência derivada da versão do banco. É ofuscação, não criptografia. O build codifica e o worker decodifica com o mesmo código.
- `workers/scoring.worker.ts`: baixa, decodifica e corrige.
- `infrastructure/scoring/worker-scorer.ts`: porta `Scorer` sobre o worker.
- `tools/build/find-leaks.ts`: verifica também os campos permitidos no pacote público.
- A situação dos parâmetros vai no pacote público, pois a tela precisa dela e ela não indica respostas.
