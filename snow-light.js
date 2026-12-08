'use strict';

// RGB samples from the bottom 27% of the five outdoor paintings.
// A small baked grid works in the local Mac and HTML builds without pixel access to the desktop.
const snowLightWidth = 36;
const snowLightHeight = 10;
const snowRoadStart = .73;
const roadColors = Object.fromEntries(Object.entries({
  'village':
    'ZEVAjlg+nlw0dkYvYkxUWE5kWEZGfHace3OVbVphaFVgYFJkb2J8lYCdmYWno4upq4+qfGd3XE1YWkhLZk1MZUxMaFZcUkNM' +
    'a11tW0ZARy0cblZUmXl+mXJptYVpiWJTXUI7Uz06cFRWakpTYUE7jFEwllw+dEYyiGdrfWRrXEdIc1xkZFJgVUVRX0hUcV92' +
    'f3mkgXupjYCqmoeti3+pb26XbWWCZVpud2JwhHeaWExXSz9GOSkoPCYePCsnZ1FTVkA+YEVCcFJNQDAwclhWcl1peVJTeVtm' +
    'Vzw5lVYxXD00dFBHZEpJZE1VVj07clpsbFdjZVZlbWB2iXWRm4Sjk4SuhHynjYWzeHmqenmnhH+rkIKml4WmfXGNTUVSQjA0' +
    'MSEjLh8faVRbnHh3oHt8soqDfWNpTDw9gl5ZbklOfmJwWTdFVjk1imBZhmlwo3x3elRJeFNSZUZJZkVHXEtabGmPhHmflYOl' +
    'nYShspGqqo2mqI2roIuvhoCuenmoenmofXupcnOfamqSVFFtaVtyg219m36FZlFWUzw5X0hIa1NakXyXcGWFXEdOWj9OSzQ9' +
    'UTs/WDQmRi0maEMzcExBbEpIdVZWb1NVkXaOkYKni36mgHifg3qjnYWmqYyoqIylr5Glu5ernYqsgXupdnakenejhnykkICi' +
    'tZGagWt4emBojG96m32JcF5vcmWEY1VnPzA1X01cUjpKQy44a1NqTjU1QSwpZ0Q3g2Bfd15ph3GJp4WToYWepoijp4ummH+b' +
    'hXqjhnymlIKonIiqq4+mtZanuZaoq42opIikm4OimIKgsY+ewpqgnIOXcGV9ZFNdjG5zjXaMfmyBXT0+Qjg3V0tfRCo1PTdG' +
    'XThJalRnUzs5XT40fl1cqoeRo4WcpYeehnWUcnSkbHChcmySfnWbeXipdnephHyojoGqm4iomYSinIapnoammICgpIehm4Gc' +
    'lH2bln2YgXOWlICdoYaehHSSXEhTXExaQDMuMSorOi84e3Kca1ZqbUhadmN+hnKLjHaMc22Wf3ikqY2mkYCjkYCmYWKKb2J8' +
    'eW2Oln6eiXukc3OlcnWngXyqf3mkf3efjoCog3mkgXeihXefeHGdeHKai3udpoiehnqeZ2B9UENINCUkOCwvamGCWU9kT0lf' +
    'UTtKcldsY0dXb2iNY2KKXmKPYWiahHymin2mdHOkgHijjXufenSef3WffXSgfHGeenKgfnild3KdeXWheXakdHOjcXCgc3Cf' +
    'd3KffXWfe3OecHCfcG6cbGeMVlJuMSs1Ylh3UktjQTE4OisxQztBTDU/X09ldWqJaWB/WVV1VV2LYGiab3CiZGqdXmicdHGg' +
    'fHSha2yeaGqcYGebZmqddHKidnOec3Gdcm+cdXGha2ycam2fbm+fZWqbX2WYa2yafXeiaWyda22acm6adG+aRUNbQzU/NSww',
  'village-lane':
    'cmF8fV9ionyBfV9ldVNKXlBqg2BbgFhLl2JHcDseh0Ydbk9KdlVSbFNgemyTl4q9no/El43FlozFqJC6n4enSDVBTjYxc1RS' +
    'bFNWY0ZAgmRnj2tie1xVk3d+poqce2qAbV96aVl4XEtreWmRVT9GXkJAakpFZ0U7WkE/XExjjWJTiV9Qr3xlwopnoWxKUzs2' +
    'dVxhnH6QuZm0q5K6ppG8qZPAno7Do4++lYW0fG+bf2qHelthbU1IZU5QeWBrf2FkXklPdWJ2h3SUnYu2oY23mIe3i4G4iX2z' +
    'dFJyaEVGjlVDZD4vWUJCTDM0d0k2h1pFaU1Klm5itYlvakxDiG14mXyWpYqswpy4tJe4tZi+p5LCh4G/jIK7qZK9ppC/l4Cl' +
    'gWd7g21/cltqh2tzgG6HeWFtYk1WYVJnZVRmXE1ibl16YluEalFxdk1almdofWNvUTw9TjItXDYmgFNEeV1le15ilnVxo4B9' +
    'noWmqo+4l4i7o428qpG4spW3tJe/moq+iYK+iIG8kIW+q5K8sJW2uZivxZ6p2bCqy6Cgc1VTbFZfX0xSV0NHaVViU0BGSzpG' +
    'YkVfclBneldoUz1CUUBNVERbdVhjm3aHp46znnyDcltptI+I06emq4+3n4q7nYq9qZC9qpG2u5q4wJ28qZG9iH+7i4C6lYS1' +
    'nYi1moe1t5e0yJ+xpoWch3SZYFV1Y09YaldleVpcVkJHXElVYDtSeVt7YkBYXVZ9ZF2FkHidn4GhrI2uoomvuJav2aiq06Sm' +
    '26mqv5ixqIy3oIm6ooy8spS8p46zvJq4rpK6oou5kYK4moS0moe3w521n4q6iYC7iH2yc3W2bmmYdWmPXktUU0FIYEtSWkpa' +
    'UjNAWjVCgnKZmIm6oo/AlIa5moKpkXynnoKmyZ6ztJKzr4+yqImtrIuwkIC2nIa2mYW5qI67tZa6po20sZO6oIq5jYC2jH61' +
    'k4GzlIO3gHq2hHu2bW+wgHu2nYq2gHisY1l6W0hPXkxZYFNwUEBdXjpLZEhgfnanenm2loOzd2iNgXCYnoOppoq2oYe1lYGz' +
    'iHmwfHWyf3azin20k4C2lYS4lIOzjoGyh32wmIe7gHu5d3S0dnS0bnGzdHKxeXWzgHixh322eXm2amGKhXelfXOkhXipVUtm' +
    'RDtQUD5SVj9UbmWOZmSTe3awdXGqgHu2iX22hHiybG+yZWyydXCudXGvaGuugHaxeXOxgHm0hX23iH+0iH6xhn61fXm1cXOz' +
    'cXGxbnGxX2iraGura26vdHKvaWukcWucjX+zdHSxW1uITkdnNSk0OzJCPDdFV01uXmeiXWimX2mpVmSpXmirZWqsa2yrUF+n' +
    'VmKpWWWqb22rYmipa22tenWwdnWwgXy0cm+jdnSrfnmxbnCwYWmtW2ercnKuYGipXmeoZWqpZmuoeHWuaG2rWWWkY2mkSEdo',
  'world-orchard':
    'RjJESyovdV5/d2B3rn5hl1w2nW1Lklc0fV1iVU5xS0t7RkNnYEA/d1NWi2xwp3daWkpcaGOdh3/JhnzEa2KXdl92fGJzj3By' +
    'jnaRlYfDinexVUJWVkRPXUpVkHWLoYOLv52mtpbAw5u/loG+RUBnTUNkcVhtXU5nrIJsp35ygWFgi2ZZfWJyfXe5gX7SdHbG' +
    'mH6rsI6winGLo4GEkoCqmYjIt5PAtpO6mIbGuJe5u5mq162nx56yoozBdG2sXFiPdG2pgXq/rI/BrJC7t5S6po3ApIrJZ16W' +
    'WEZuSzpLbGCQWEpdWUhZX0xZf2RzfGNwXEpchHm0hX7NgH/PjoTNtZTFwJi6v5mzyp62nonIhX3JgXzLnonKp4zGs5O8noa8' +
    'ennIioDJh4HPn4vLfHrLbnPJgHzKk4PIl4TCeXjLc3bPXluXU0BnZ1F5X1OCTkFcUUlpX1d/uZiyzaOlxp2vjILLgn7QhH7L' +
    'kYXNgn7OkoLGjX27iH7EenrOc3nRcXfQe3vPgHzOhXzKh37KfnzPenrNhoHTgn7Rhn/QoYnJoYnHlYXLfnnFhHzMb3DCUUt+' +
    'PjRVa1WFkX+8hneyl4S/lYK/q4u8pYqzpIq9rY6/ro/ElIPHj4DEqo7Gn4e8pIq/k4PHiH/NeXrPeHjPbnTPennOjoDIgXvK' +
    'ioDPi4DOe3jJd3jNmIbMqIvHqIvFi33DgXnDdHbNcnXKc2y0Lyo9SUFnh3m7p4i5moW9pIi9kn66poq2rou+oIbClYLIoYjJ' +
    'iHu+mYO+pom/kIDHeXjMcXPMcXLKfnfLdHXMlYPKlIDBmILFe3jOg33PiH3MgXjHgnzPgnvMfHfIfHXCd3XJZm3Gc2mtYl+q' +
    'c268gXS5ZGOminvCoIS9pIa6fXS3ooW8kH7De3bHdnXLenjKh3vGfXS9iHvFeXXIcnPKbnHKcnLKcnPLg3jIgnnIdnG9hnnG' +
    'bXHLcXTNdHTLam7DcXDCh3zKcHPKYmvDaHDJZ2u7Vkx8VD1tWGS8a23BfnTAbW28dHC/ami0d3C6enPAZ2vDeHHDZmzFb3HJ' +
    'fHTBamm3c3HFX2rGZGvHYWjEbWzDbG3GXWfCeHPDam3CZ2vGZWzIYWrIVGXEbnHJZGq9amy/c3LGVGXBVGa/YmGpZlaNVD1i' +
    'R1uzWGG3VWG3XGK1XWS3YWWzdXC/Y2e9Y2e+VGPAWGTBYGjCaGzBaGu9WWK2YmjBTF+/VWPATl+9TF27XGfCUF+2aWvDZWvG' +
    'WmXETGDBTGC+V2XAXmnBVWG0YWe4XGe/UmG4d3G8dW+5SzliNkqWQ1arUF+2QFevSlqxU1+3QFi0RFu2S1y2VmK7TF+7V2K7' +
    'XmW4T1ywUmC7Rlu3Pli2Rlu3PVi2Ole2SF66VWK9RFu5U2K/PFa4Q1u6Rly4TV65Rl23U2O7SVyxSV+4cm6/Y2W1S1aZNDRM',
  'world-ridge':
    'aUZeWURZaEZFWkBHRjlRhF5adltffFNJnnFgnG9fTDg2f2J6eWB5UT1IgGR6fGeVrY61k3GDo359p4SliHOnh3zGhH7MtJXJ' +
    'z6TDwZ7GvJnHmInMnIbEn4a+to+jmXmGgWySmIK6bV6DRj5da0Rlb0Vpf2B2ZU5jPi4/cUxHimh0iWFmlHF7oHl0cFFWZ1R2' +
    'g2uVd2eXfm6qmITEuZfBtZS+36+w1aa1w5m/v5jErJHKqY/LqpDIr5PIqYzFqIvHuZXF2aa636y1vJvCkIPGemylaFZ5ZUpv' +
    'XkJvd1V4ZFN2STpPRS4xXT05aUxcoIK0j3GNrYiU0KOlknepfHCwoIjFj32+gHjEpIq/x5q41KO2zZ+7wJnBs5HEpIzJloXK' +
    'i4DIh33Ii37Hl4TIrY3FtZLDqozFbXHAdmmecVuDalmOc1WDWjhUZjxWcFiIZVV9Rz1cfF56h3GnrYy/q4zB1qGwzZuxuJK9' +
    'hn3HhnrFloHDponDupG9v5a8tJDBqYzDoYjGnIbHiX7HgHvJf3nIgnjFhXrGg3rHhnvHgXrHbnDDg3zHc1+NcVuIeV2SalmK' +
    'TCtAZURkYl+ekoHAhGuXg2qUn4fEgXjEr4vDnYK8kn68kn+/mYPEloHDl4DBm4LClYHCk3/Bkn7Bi3zDhnvFgXnGgHrHgXrG' +
    'i33Fj3/FkIHGgXrCdnTBfnvIhYDPU015cWKVdk+DdVSHVzVSRC5NVzpZVTxVfWWFmn+xq4q+fXbAenXBh3m+pIa5r4q4rIq8' +
    'nYTAkYDEjHvBjH3EhXjChXnCe3XCd3PCeHTCeHXEg3nDjn/FfHbDjIDHdHPEZV+gW1qVb222UlqfVUhmfmSgeVaIZUhyW1KJ' +
    'PDFLSTtbZV+YcFRmfWugfXa/cW+7inu9qoi6pIS4pYa7kH6/jHzBg3jAfnXBfXXBeXPAfnbCeXPBdXLBeHTBfnbBgXnBcHHA' +
    'i37FYGWyZGWtcmWheXW+gnSzcXPGhH7LYmSzZTtbYEV1SzJTPTZXUVGPam28gnW0dHC4dHC5i3m6j3m5kny6kHy7iHi7gXa+' +
    'd3K9cnC+eHK/Z2y9enO/bW69bGy8dXK/dXS/gHa/Zmy7f3jDYmrAZGu7TlGMW1yfVlqeWlSOamWnZm7BZ12cXz5pRipCPCg9' +
    'PDlfTlifbW+8bGu1dXC4hXe7gnW6hXi7eXK5gXW5c3C6Z2u6a2y5a2u5YGe4cG68aGu7cm+8d3K+bG28bW68Y2u7eHO8XGa4' +
    'XGa5U1yjRUp/RUh7TFKRR0uDZWi3W2W0VVGHUDxiTTBSPSg/aGu3WWW2XWe2b2+6dG62a2u1eHG4Zmi2bGu2Y2m3YWa0Y2e1' +
    'YGe1YGa0Z2q3X2e3WGOyZWi1XGa3Ymm6Ymm4V2Owa268YWm6XGi8X2m8V2i+WWi7Vma7b3HBYWy/WWGpTUp9WERuOjBKNSk+',
  'world-market':
    'SjtLUUBNV0BJWTk1ZD01dVNPmW5YjWpmYVJmVkphXDw9gVdMZ0ZGelpci2hdeVhTaUpMQTVKYU9gSzQ1VDEoaUpPjmFRpnNQ' +
    'nGhMilhGS0BbbFpnS0VMgUsvVjQkZlJTiGJTgV5UflQ/Vz1CYVaCXlaBWklcZVZ6ZlNveV5jdFZVZUxWhHSZgHewPjNDJx4o' +
    'UUNUd1lbkG9ohWNje19sd2uegXewV0hhZUtcaVVscVNUf15XdFNOh2VmnYOgpY+8kn2ddEtEYkRCd1pahGJXh2RcbktGRTVE' +
    'cGKfjYDAkIfFlobAoIatrIOGyZFlwIhkgGiCiH64cmOIblhqjHGGk250rYV8mnBupISYmIO0c2ugbl+Fk3OOqXp7rXVYzZJh' +
    'tHdWpnh0qYieg3eolH2dlXWGmnyRmXJtwIxoqXtmpIGVbWSWcleMYU93YlV2XktealFdhVtSzZNoxoxnd1xqWFF2ZlJlfF5s' +
    'dlxsmm5nvop2k2RahFxdcFx4Z1qCfmWFr4CLq3hqrXJY2JhhmmVOmWZXbVhzXlN0fF5msX9xemFvh2VkxI5zr3xoc1JVd2eR' +
    'blOCglyEdFpxdVdjcVZfdlRTtX9goW9cW0tjVU1vVUVWellfaFJkjmJbwYZlkWFVkmhqbld0blyAlXiim3SKlWhinGhZ1plm' +
    'pG1VhFZLYVBsVUtkfltbvoBiclVcgWZ1nXJrnG9qb1NfeGCLXURncUprknKefmeHalJjjGFgpHFZlmpjZlNrWVR+all3W0lb' +
    'fVldfVperXlrjWNln3WApYKol36wlXiiknCMeVhff1hXs3xgg1tZa0tNVkptVUxodVdevoJreFxoZlBbm2ldp3NpoIGpfl+M' +
    'WENpbFmCcG6tl4CwcF5+aE9cnXBojGFaWEtmX1iCfmuVbVVqclhvkm2Bt4B4pX2Yp4GemX2onoW2h26Ze1tpdFVefFhYnG9k' +
    'hV5fZU1ZZVh8T0lmdltsu4J1iW+LemR/pn6QnIm/f2qoYEJoTT1dXDBCaVB0cnCzknume2J9so2ulXWQZ1uEbGGPWE1rb12C' +
    'm3yjjHKds4ikq4exooGnj3ipfG+pbVqAWktpZk1bflhawoZmkGReclx8iXu1fHWxm4S3n3yZaFVxfWV5p5PKanC/cWaeWlJ9' +
    'RyxAPzdQVTRMa1uSfHOxb2KSbG+7iIDJemyhc2mhcGaakHmthnSoinamlHyvhHOqiHSudWyqb2OWVElrXVJ5WExqaVJnqnx6' +
    'lHOPnIOyh3uzlYfKiH/CpYq4h3y7gHGhd2+vb1N+ZUpwUkRvNDRUPzNBPTROUjNNUklwaVyHWFWMW2e2enW+gni7f3a5bmmp' +
    'e3Gvg3SvZmSjbmeocWWdZV2RRENtTUpxVk94WU5xalRsqXyKk3ywb3C5gXvBZm68in/BdXa+d3a9eWqbV0trUzZGTz5ZOjVQ',
  'world-station':
    'iW+TrJK2oYOdjW+JfGmNgW6Se3GifHOkenCheG+gf3SihnupiHuvlIi8lIjAlIjAjH2zmYrAlIi9in2zl4W8monAlIW8i3yz' +
    'ln6olH2nk3ulknqkkXqhknuil3iUq4yovJ/GtZjAl36ekXiYg2d6bVFkjWRrimBniGZ0pYORmIazm4q2nom5p5LCrpfBkXqk' +
    'k4S7loa9k4a+j4K6kYK3mIm+k4a+jYG5jH+1lIi9lIjAkYS8jHytnYy9sJnIoIm3ooq0qJC6noGZZ0picFRnZ0teYkldkXeL' +
    'g2d8dlpvn3eDimJunnqFqISQr4umtJCrtZa5tJS3spS6qYyyoo29oIu7m4u+kYG0lIS3mYm8mInAloa9inuwmIm+mInAmYrB' +
    'n4y9moi5w5+7rIikrIaepoGYp4mokXOScVBRYD4/dlBdupOghXCJX0pie1trwKCvyaSukGt1u4uE26yl4a+z1qSnoYmzpo23' +
    'r5K8rpG7pZG+kX2rnYq7nYq7monAl4W8hXeploi6mYi+mYi+loa8j3+1oYiwr5a+xJmnsoaUbEpWmniEgmZ2blJiZ0tZblJg' +
    'f2uKbll4hGyJln2ahWFig19gwpaU3rKw3bO+uY+azJ+zyZuvwpm2vZSyqJC6ln2npo28po28nYvCmYi+jX2ukoKzpYy7po28' +
    'sJG8ro+6mH+wpYy9wZ+8n32abl16Z1ZzSzE4Vz1Ea0lUdVNfgW+MTDtYVj1KfmZzim+IkXaP1Ki10KSwuZGnxZ6016Sw0p+s' +
    'wpu3uZKuoImwln6moo3Cnom9mIa+mYjAmIOzkHursJC2s5K5xJivy5+2r5a+nYOsloO0qJbGmISve2eSaVd4gW6QcVt+e2WI' +
    'dGSEYFBwYVBtZlRxiWuMt5m7uZvDnoGoto+nyKC5vpe5uZGzrI+5q423kHynlIGsoY3EnYnAmIa+m4rCmYa3iHWmq4y5q4y5' +
    'so21tZG5rJPCm4Oyi362jYG5k4rGk4rGmYzClIi9l4KymoW1hXWmlIS1fGaJhnCTvZq7uZa2oIm3oIm3tZK2s5C0pIu6pIu6' +
    'nom7nom7jHqok4GvmYrDlIW+lITBl4bDmIi7hXWomoW1m4a2m4m8nou+oYzBnom9ioG9hXy5iYK+jYbDkIbDf3azfGydkoKz' +
    'jYTCjIPBp5C+qJHAnYi6oIu9i3ipnYq7n4q8nom7l4W9mIa+mIa9koG3i3ink4GvlIbCk4XBkYO+lIbClIW7inuwiXismIi7' +
    'k4S9l4jBk4XBk4XBi4TBhn+8gnu3hX67l4rClIjAin68jYLAj4XDj4XDioG9kIbDkIG3iHivkYS8koW9kYO+k4XBjIG+j4PB' +
    'lIi9hXiuiHerlIS3kYXDjYLAjIG+kobEjIK6iH21gnWrkoW7jYLAj4PBj4XDj4XDjIXCiYK+gnu2gnu2iH/Aj4bGlInIkobF',
  'world-grandpa':
    'aWeZW1mLfnu9dXG0c3StUVKLMy4+PztLT0hbPzhMNDNKOzpRRUJnaGWKinypfW+diW17q4+dkXZ9gmdug2BZi2hhhmVigV9d' +
    'fW2CWEhdaV5/b2SFRkRlXVp7a22gUFKFiH6rfXSgZmWNXl2FeHW3f3y+j4bGjITEenq3bGypYF+KX16JdG6gdnCignqwhX20' +
    'ioO+ioO+i4G2i4G2mYatnYqwpYmZkHSEd11kfGFofVtZcE9MdF97jXiUlIrAf3WreHayfHq1dHGsg4G7jYWvaGCKTEpmT0xo' +
    'ena5fnu9hn+8gXq2k4nBlIrCkYjEkIbDmYm8n4/CopC+nou6koi9jYO5kH+umYm3m4Wrm4WrtZGfvJimzZuR06GXvpilt5Ge' +
    'ppC1mYOopJG3iXadmo/AhnusgXqldm+aTEpdRUNWQUNaQkRbdHS0b2+vgXy9gn2+fXaykInEk4rIjIPBioLCkIjIkIbDj4XC' +
    'lIi9lIi9rY+ouZq0uZarupesw5qowpmnwZegxZulrY+urI2tmIW0lIKwkoS0kYOzkIS1jIGyc26YXlmDYF58SUZlYWKZYGGY' +
    'enW7fnrAeHe8eHe8d3a7d3a7eHe8d3a7fXi3fnq5jIPAjYTBj4K3k4a8koO6lIW8pY21oYqyp5C1noaskoS2k4W3mISvpZG8' +
    's5GrupiyrJS8oYqykYa+kYa+iITAfXq1enq6bGysb3C2b3C2b3C2dHW7e3rBd3a9f3y+e3e6fHi7ena5dnO0fXq7dHS1dna3' +
    'gXq2fXaziHail4WyqIunqIunmIi5inqrhXy2iH65in+3in+3j36vmoq7tJa1qYuroI28loOyiYK9iIG8fn3Ceni9eHrCc3S8' +
    'ZWetaGuwbG2wZ2isa2yyb3C2dHO6dnW8dnW6e3q+fHi6fHi6eHSze3a1jHyvkYG0kH2sjXupd3SzdHCvena3ena3fXi3fnq5' +
    'hnirloi6s5GrspCprJK5n4WsiX62in+3f3u6fnq5eHe+dHO6aG22Zmu0YWeuZWuyaGuuZGapZWapZ2isZmisaGuua2yvbW6y' +
    'cXC1c3G2fnOuhHi0jHqoloOyhHu3fHOvdnO0d3S1bm+za2yvcXGzdna3hHqyhHqyiXqwinuyin2zhXiufHe2d3Oya22zaGuw' +
    'bG62YmWtdHW7ZWasbW+1ZmiuZWmzWl+oZGmwZGmwaWyyZ2mvZmywYGaraWuuZ2isdG+uenW0bm6vdHS1d3S1d3S1eHW2dnO0' +
    'bm+zb3C0cXGza2usbm2ycG+0d3SzdXGwdnOudnOubm6vbGytWFqeZWerbW+1YGKoZGasZWeta2yvb3C0ZmyzZGmwZmiua22z' +
    'bG60bnC2YGiuYGiuYmitYmitZGmwXmSrX2WpYmitYmWraGuwZWetaGuwbW+zZ2mtW2GmZGmuYWSpZWetZGmuYWesXWWrXWWr',
}).map(([name, encoded]) => [name, Uint8Array.from(atob(encoded), byte => byte.charCodeAt(0))]));
function sampleRoad(name,u,v) {
  const grid = roadColors[name];
  const x = clamp(u*snowLightWidth - .5,0,snowLightWidth - 1);
  const y = clamp((v - snowRoadStart)/(1 - snowRoadStart)*snowLightHeight - .5,0,snowLightHeight - 1);
  const x0 = Math.floor(x), x1 = Math.min(x0+1,snowLightWidth-1);
  const y0 = Math.floor(y), y1 = Math.min(y0+1,snowLightHeight-1);
  const mix = (a,b,amount) => a + (b-a)*amount;
  return [0,1,2].map(channel => {
    const read = (column,row) => grid[(row*snowLightWidth+column)*3+channel];
    return mix(mix(read(x0,y0),read(x1,y0),x-x0),mix(read(x0,y1),read(x1,y1),x-x0),y-y0);
  });
}

const snowDistrictLights = districts.map(district => ({
  name:district.art, right:.06-district.start, width:district.width, fade:.05
}));

function roadSnowColor(x,y) {
  const mapX = (x-snowView.stageX)/snowView.stageWidth - villagePosition;
  const mapY = (y-snowView.stageY)/snowView.stageHeight;
  let color = sampleRoad('village',mapX,mapY);
  for (const layer of [{name:'village-lane',right:.06,width:laneWidth,fade:.08},...snowDistrictLights]) {
    const u = 1 + (mapX - layer.right)/layer.width;
    if (u < 0 || u > 1) continue;
    const paint = sampleRoad(layer.name,u,mapY);
    const opacity = clamp((1-u)/layer.fade,0,1);
    color = color.map((channel,i) => channel + (paint[i]-channel)*opacity);
  }
  if (body.dataset.time === 'night') return color.map((channel,i) => channel*[.88,.89,.91][i]);
  if (body.dataset.time === 'day') return color.map((channel,i) => channel+(255-channel)*[.12,.102,.079][i]);
  return color;
}

function snowColor(color,offset) {
  return 'rgb(' + color.map(channel => Math.round(clamp(channel+offset,0,255))).join(',') + ')';
}
