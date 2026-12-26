# Gera os dados do jogo Jornada aulape a partir do catálogo real.
# Uso: python3 _fonte/gerar-jogo.py  (na raiz do site)
import json, pathlib, unicodedata, re, collections
raiz = pathlib.Path(__file__).resolve().parent.parent
cursos = json.loads((raiz/'_fonte/cursos-todos.json').read_text())
def slug(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii','ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+','-',s).strip('-')
MUNDOS = {
 'Emprego CLT': ('Mundo do Trabalho CLT','🏭','#E4572E','../simulados/auxiliar-administrativo/','Simulado de Auxiliar Administrativo'),
 'Tecnologia & Dados': ('Mundo da Tecnologia','💻','#0B4F4A','../laboratorios/programar/','Laboratório de Programação'),
 'Base Escolar & ENEM': ('Mundo ENEM e Escola','🎓','#7C4DBD','../simulados/enem-redacao-matematica/','Simulado ENEM'),
 'Comunicação & Gestão': ('Mundo da Gestão','🧭','#B93A17','../simulados/vendas-atendimento/','Simulado de Vendas e Atendimento'),
 'Pacote Office': ('Mundo Office','🖥️','#1D6FB8','../simulados/excel-informatica-trabalho/','Simulado de Excel e Informática'),
 'Línguas': ('Mundo dos Idiomas','🌎','#0E7A5F','../simulados/ingles-basico/','Simulado de Inglês Básico'),
 'Concursos': ('Mundo dos Concursos','🏛️','#8A6D1F','../simulados/portugues-matematica-concursos/','Simulado Português + Matemática'),
 'Design & Marketing': ('Mundo do Design e Marketing','🎨','#C2185B','../pratica/','Aulas práticas'),
 'Saúde & Bem-estar': ('Mundo da Saúde e Cuidados','🩺','#2E7D32','../simulados/seguranca-trabalho/','Simulado de Segurança do Trabalho'),
}
def relacionado(c):
    i = c['id']
    regras = [
      (('python','algoritmo','programacao','javascript','html','css','logica-programacao'), ('../laboratorios/programar/','Laboratório de Programação')),
      (('excel','planilha'), ('../pratica/excel-planilhas/','Prática de Excel')),
      (('matematica','raciocinio'), ('../pratica/matematica-comercial/','Prática de Matemática')),
      (('folha','departamento-pessoal','dp-'), ('../pratica/folha-pagamento/','Prática de Folha de Pagamento')),
      (('logistica','estoque','inventario','conferente','expedicao'), ('../pratica/logistica-estoque/','Prática de Logística')),
      (('caixa','atendimento','vendas','telemarketing','recepcionista'), ('../pratica/caixa-atendimento/','Prática de Caixa e Atendimento')),
      (('portugues','redacao','gramatica'), ('../pratica/portugues-redacao/','Prática de Português')),
      (('ingles',), ('../pratica/ingles-atendimento/','Prática de Inglês')),
      (('hardware','manutencao','montagem','suporte'), ('../laboratorios/montar-pc/','Jogo de Montar PC')),
      (('windows','linux','sistema-operacional'), ('../laboratorios/formatar-pc/','Simulador de Formatação')),
      (('producao','qualidade','pcp'), ('../pratica/producao-qualidade/','Prática de Produção e Qualidade')),
    ]
    for chaves, link in regras:
        if any(k in i for k in chaves): return link
    return ('../cursos/%s/' % i, 'Página do curso')
mundos = []
por_cat = collections.OrderedDict()
for c in cursos: por_cat.setdefault(c['categoria'], []).append(c)
assert set(por_cat) == set(MUNDOS), (set(por_cat), set(MUNDOS))
total = 0
for cat, lista in por_cat.items():
    nome, icone, cor, chefe_link, chefe_nome = MUNDOS[cat]
    s = slug(cat)
    fases = []
    quiz_mundo = {}
    for c in lista:
        rel, rel_nome = relacionado(c)
        fases.append({'id':c['id'],'titulo':c['titulo'],'icone':c.get('icone','⭐'),
                      'nivel':c.get('nivel',''),'horas':c.get('horas',''),
                      'descricao':c.get('descricao',''),'totalAulas':len(c.get('aulas',[])),
                      'rel':rel,'relNome':rel_nome})
        quiz_mundo[c['id']] = c.get('quiz',[])
    mundos.append({'slug':s,'categoria':cat,'nome':nome,'icone':icone,'cor':cor,
                   'chefeLink':chefe_link,'chefeNome':chefe_nome,'fases':fases})
    total += len(fases)
    (raiz/'jogo/dados'/('%s.js'%s)).write_text(
        'window.JOGO_QUIZ=window.JOGO_QUIZ||{};window.JOGO_QUIZ[%s]=%s;\n' % (
            json.dumps(s), json.dumps(quiz_mundo, ensure_ascii=False, separators=(',',':'))))
assert total == 127, total
ids = [f['id'] for m in mundos for f in m['fases']]
assert len(set(ids)) == 127
(raiz/'jogo/dados-mapa.js').write_text(
    'window.JOGO_MUNDOS=%s;\n' % json.dumps(mundos, ensure_ascii=False, separators=(',',':')))
print('mundos:', [(m['nome'], len(m['fases'])) for m in mundos])
print('total fases:', total)
