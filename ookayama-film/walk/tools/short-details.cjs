// The screening copy of the five-minute edition only describes the
// part that is on screen. Markers and floor changes stay in camera time.
const excerpts={
 square:[32.62,'駅前の交差点から見上げる、東急ストアの赤い文字。'],
 entrance:[8.22,'大学の銘板の前を通り、百年記念館の脇から中へ。'],
 plaza:[112.584,'光の差す階段を下り、地下2階の大きなディスプレイの前へ。'],
 library:[104.184,'書架を抜けると、吹き抜けの下にもうひとつの閲覧フロアが広がります。'],
 auditorium:[24.261,'扉の向こうは木の壁に囲まれた大空間。中央の通路から舞台に近づきます。'],
 honkan:[22.465,'時計塔を見上げて、石造りのアーチから色鮮やかなガラスの待つ玄関ホールへ。'],
 ridge:[48.649,'石川台を歩き、青いガラスが目を引く1号館を見上げます。'],
 nine:[66.287,'西9号館のホールへ。扇形に並ぶ赤い客席を上り、振り返ります。'],
 terrace:[15.134,'窓の光を受ける長いテーブルと、まあるい照明の間を歩きます。'],
 pond:[20.499,'木立の間を抜けて、水面を見渡せる池の南岸へ。'],
 north:[43.224,'坂の途中で線路の方へ。足元を走り抜ける電車を見送ります。'],
 green:[10.273,'桜に沿って呑川の緑道を進み、緑が丘へ続く連絡橋をくぐります。'],
 dusk:[44.472,'屋上庭園で振り返ると、夕日に染まる桜並木と時計塔が見えます。']
}
function extract(rows,k,n){
 const current=rows.findLast(([t])=>t*60<=k)
 const points=rows.filter(([t])=>t*60>k&&t*60<k+n).map(([t,...data])=>[+(t-k/60).toFixed(4),...data])
 return [[0,...current.slice(1)],...points]
}
module.exports=function(c,levels,clip){
 const {offset:k,frames:n}=clip
 const [thumb,desc]=excerpts[c.id]||[c.thumb,c.desc]
 if(thumb*60<k||thumb*60>=k+n)throw Error('Missing still '+c.id)
 const copy={...c,n:clip.n,frames:n,duration:n/60,markers:extract(c.markers,k,n),thumb,desc}
 if(c.id==='square')copy.title='東急ストア'
 if(c.id==='entrance')copy.title='大岡山の正門'
 if(c.id==='honkan')copy.title='本館の時計塔'
 if(c.id==='ridge')copy.title='石川台1号館'
 if(c.id==='nine')copy.title='西9号館のホール'
 if(c.id==='dusk')copy.title='夕暮れの屋上庭園'
 return [copy,extract(levels,k,n)]
}
