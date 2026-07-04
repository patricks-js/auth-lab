# Auth

## Ponto de acerto:

- Definir issuer e audience, que pode ser util principalmente quando lidamos com microservices ou microfrontend que criamos audiencia especifica para o token
- User um algoritmo forte para hash de senha (aegon2)
- Mensagens de erro generica para falhas na autenticação e validação de sessão/token
- Exp time de 15 minutos (ideal)
- Usar algoritmo forte de hash para o jwt (HS256)
- Verificar issuer e audience no token
- Hash *hardcoded*, pois envita perigos de segurança como algorithm confusion

## Pontos de atenção

- [x] Não validar o tamanho do auth secret (min recomendado de 32) e formato (pode ser base64)
- [x] Definir issuer e audience nas variaveis de ambiente corretamente e com valores reais (iss: https://auth.domain.com e aud: api.domain.com)
- [x] Utilizar processos externos (ex: openssl) para gerar strings aleatórias
- [x] Prestar atenção na semântica dos status code (401 -> 409 para email duplicado)
- [/] Messagem de erro generica para o usuário (evita ataques como user enumeration) e registrar causa do erro como log internamente (banco de dados)
- [x] Validar se o token é exatamente *Bearer token*
- [ ] Adicionar rate limiting para a rota /login para evitar ataques de força bruta
- [ ] Adicionar validação mais rígida para senhas

> Obs: Localmente não é necessário, mas em ambientes como homolog e produção, armazenar o *auth secret* em um *secret manager*
