<?php
// ЛР6. Учебные данные для AJAX. Сичкар С. А.
header('Content-Type: application/json; charset=utf-8');
$type=$_POST['type'] ?? $_GET['type'] ?? ($_SERVER['REQUEST_METHOD']==='GET'?'news':'');
$data=json_decode(file_get_contents(__DIR__.'/news.json'),true);
function reply($data){echo json_encode($data,JSON_UNESCAPED_UNICODE);exit;}
if($type==='nickname'){
 $names=explode(' ','alex alina alexey alexa anton anna andrey andy artem arina alla artur bella boris daria denis igor irina ivan kirill lisa marina maxim nina oleg pavel roma sveta');
 $q=trim((string)($_POST['q']??''));
 $result=array_values(array_filter($names,fn($n)=>stripos($n,$q)!==false));
 $offset=max(0,(int)($_POST['offset']??0));
 reply(['items'=>array_slice($result,$offset,10),'total'=>count($result)]);
}
if($type!=='news'){http_response_code(400);reply(['error'=>'Неизвестный тип запроса']);}
if(isset($_POST['id']))reply($data[(int)$_POST['id']]??['error'=>'Нет новости']);
if(!isset($_POST['page']))reply($data);
$q=preg_quote(trim((string)($_POST['q']??'')),'/');
$matches=array_values(array_filter($data,fn($n)=>preg_match('/'.$q.'/iu',$n['title'].' '.$n['summary'].' '.$n['text'])));
$items=array_slice($matches,max(0,(int)$_POST['page']-1)*5,5);
foreach($items as &$row)unset($row['text']);
reply(['items'=>$items,'total'=>count($matches)]);
