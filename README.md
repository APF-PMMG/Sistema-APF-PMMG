# Sistema APF – PMMG

Roteiro, checklist, prazos e modelos editáveis (.docx) com preenchimento automático para o escrivão de **Auto de Prisão em Flagrante** da PMMG.

- **Qualquer Unidade**: o usuário escolhe o batalhão (ou preenche outra unidade) e o cabeçalho, o rodapé e os textos das peças saem com o nome, a sigla, o Comando/RPM, o endereço e o comandante da Unidade. Os dados ficam salvos no aparelho. Unidades pré-cadastradas: `js/unidades.js`.

- **Não ratificador** (caso mais comum) e **ratificador**, na ordem das peças do Manual de Polícia Judiciária Militar (BEPM nº 09, de 29/02/2024).
- Modelos no padrão do MIV/PMMG 2025: escudo da PMMG de 2 cm, alinhado à esquerda, e fonte Arial (alternativa oficial à Rawline).
- Tudo roda no navegador: **nenhum dado é enviado a servidor**. Os dados ficam só no aparelho de quem usa (`localStorage`) e podem ser apagados no botão "Apagar dados deste APF".
- Funciona **sem internet**: depois do primeiro acesso, como app instalado (PWA), ou como pacote local (abrir o `index.html`).
- `imprimir.html`: roteiro e barema em A4, para contingência em papel.

Ferramenta de apoio. Não substitui o CPPM, a ICC 02/2014 nem o Manual de PJM. Valide sempre com o NJD da Unidade.

## Atualizar os modelos

Os textos ficam em `../gerador/modelos_def.py`. Para regerar, rode `python gerador/build_docx.py` (cria `modelos/*.docx` e `js/modelos.js`).
