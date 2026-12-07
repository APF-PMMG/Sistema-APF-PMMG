/* Unidades pré-cadastradas. Para incluir outra, copie um bloco e preencha.
   cab_comando = 2ª linha do cabeçalho dos documentos (Comando/RPM a que a unidade pertence).
   Campos em branco são completados pelo próprio usuário na tela e ficam salvos no aparelho. */
window.UNIDADES = [
  { id: 'bpchq', nome: 'Batalhão de Polícia de Choque', sigla: 'BPChq', cab_comando: 'Comando de Missões Especiais',
    endereco: 'Rua Campina Verde, 593 – Bairro Salgado Filho', cidade: 'Belo Horizonte', cep: '30.550-340', telefone: '' },
  { id: '22bpm', nome: '22º Batalhão de Polícia Militar', sigla: '22º BPM', cab_comando: '1ª Região de Polícia Militar',
    endereco: '', cidade: 'Belo Horizonte', cep: '', telefone: '' },
  { id: 'outra', nome: '', sigla: '', cab_comando: '', endereco: '', cidade: '', cep: '', telefone: '' }
];
