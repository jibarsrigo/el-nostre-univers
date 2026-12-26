'use strict';
// Each mission gives the written word a purpose. No names or handwriting are transmitted.
const CORREU_TASKS = Object.freeze({
  words: [
    {id:'w-sol', to:'EL MUSSOL', text:'SOL', prompt:'EL MUSSOL VOL VEURE SORTIR EL SOL.', reply:'QUINA LLUM MÉS POLIDA!'},
    {id:'w-flor', to:'EL CONILL', text:'FLOR', prompt:'ENVIA UNA FLOR AL CONILL.', reply:'LA POSARÉ VORA LA PORTA!'},
    {id:'w-lluna', to:'EN ROSSET', text:'LLUNA', prompt:'EN ROSSET CERCA LA LLUNA.', reply:'JA LA VEIG. ÉS PRECIOSA!'},
    {id:'w-regal', to:'EL CONILL', text:'REGAL', prompt:'AVUI TENIM UNA SORPRESA!', reply:'QUINES GANES D’OBRIR-LO!'},
    {id:'w-bosc', to:'EL MUSSOL', text:'BOSC', prompt:'ESCRIU ON VIU EL MUSSOL.', reply:'AQUÍ TENIU CA NOSTRA!'},
    {id:'w-mar', to:'EN ROSSET', text:'MAR', prompt:'ON PODRÍEM ANAR D’EXCURSIÓ?', reply:'VULL VEURE LES ONES!'}
  ],
  messages: [
    {id:'m-dia', to:'EL CONILL', text:'BON DIA', prompt:'SALUDA EL CONILL.', reply:'BON DIA, AMIGA!'},
    {id:'m-regal', to:'EN ROSSET', text:'TENC UN REGAL', prompt:'AVISA EN ROSSET.', reply:'VENC DE SEGUIDA!'},
    {id:'m-bosc', to:'EL MUSSOL', text:'VINE AL BOSC', prompt:'CONVIDA EL MUSSOL A PASSEJAR.', reply:'ARA VENC VOLANT!'},
    {id:'m-bes', to:'EL CONILL', text:'UN BES', prompt:'ENVIA UNA MICA D’AFECTE.', reply:'I UN BES PER A TU!'},
    {id:'m-nit', to:'EL MUSSOL', text:'BONA NIT', prompt:'DESITJA-LI UNA BONA NIT.', reply:'QUE TENGUIS BONS SOMNIS!'},
    {id:'m-aviat', to:'EN ROSSET', text:'FINS AVIAT', prompt:'ACOMIADA’T D’EN ROSSET.', reply:'ENS VEIM UNA ALTRA VEGADA!'}
  ],
  free: [
    {id:'f-conill', to:'EL CONILL', text:'', prompt:'QUÈ LI VOLS CONTAR AL CONILL?', reply:'GRÀCIES PER LA TEVA CARTA!'},
    {id:'f-rosset', to:'EN ROSSET', text:'', prompt:'INVENTA UN MISSATGE PER A EN ROSSET.', reply:'QUINA SORPRESA!'},
    {id:'f-mussol', to:'EL MUSSOL', text:'', prompt:'ESCRIU EL QUE TU VULGUIS.', reply:'GUARDARÉ LA TEVA CARTA!'}
  ]
});
